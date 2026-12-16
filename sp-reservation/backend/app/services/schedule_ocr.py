# app/services/schedule_ocr.py
import difflib
import io
import os
import re

import cv2
import numpy as np
import pytesseract
from PIL import Image, ImageDraw, ImageOps
from scipy import ndimage
from scipy.spatial import ConvexHull

_WIN_TESSERACT = r"C:\Program Files\Tesseract-OCR\tesseract.exe"
if os.path.exists(_WIN_TESSERACT):
    pytesseract.pytesseract.tesseract_cmd = _WIN_TESSERACT

BACKGROUND_DISTANCE = 60
COLOR_TOLERANCE = 6
START_HOUR = 7
ROUND_MINUTES = 15
MIN_BLOCK_AREA = 300
DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
GRAY = np.array([0.299, 0.587, 0.114])

TABLE_ROUND_MINUTES = 30
TABLE_PAD = 25


def _clusters(indices):
    centres, start, prev = [], None, None
    for i in indices:
        if start is None:
            start = prev = i
        elif i == prev + 1:
            prev = i
        else:
            centres.append((start + prev) / 2)
            start = prev = i
    if start is not None:
        centres.append((start + prev) / 2)
    return centres


def find_grid(rgb):
    header_bg = np.median(rgb[3], axis=0)
    diff = np.abs(rgb[3].astype(int) - header_bg).sum(axis=1)
    col_bounds = _clusters(np.where(diff > 40)[0])

    x = max(2, int(col_bounds[0]) // 6)
    brightness = rgb[:, x].astype(int).sum(axis=1)
    seps = [
        y
        for y in range(25, len(brightness) - 1)
        if brightness[y] > brightness[y - 1] + 25 and brightness[y] >= brightness[y + 1]
    ]
    row_h = (seps[-1] - seps[0]) / (len(seps) - 1)
    grid_top = seps[0] - row_h
    return col_bounds, grid_top, row_h


def y_to_hour(y, grid_top, row_h):
    return START_HOUR + (y - grid_top) / row_h


def fmt_time(hour):
    total = round(hour * 60 / ROUND_MINUTES) * ROUND_MINUTES
    h, m = divmod(total, 60)
    suffix = "AM" if h < 12 else "PM"
    return f"{(h - 1) % 12 + 1}:{m:02d} {suffix}", total


def find_blocks(rgb, col_bounds, grid_top):
    area = np.zeros(rgb.shape[:2], dtype=bool)
    area[int(grid_top) + 1 :, int(col_bounds[0]) + 2 :] = True
    for b in col_bounds[1:-1]:
        area[:, int(b) - 1 : int(b) + 2] = False

    codes = (rgb[:, :, 0].astype(np.int64) << 16) | (rgb[:, :, 1].astype(np.int64) << 8) | rgb[:, :, 2]
    values, counts = np.unique(codes[area], return_counts=True)
    top = int(values[counts.argmax()])
    background = np.array([top >> 16, (top >> 8) & 255, top & 255])

    far = np.sqrt(((rgb.astype(int) - background) ** 2).sum(axis=2)) > BACKGROUND_DISTANCE
    candidates = area & far & (rgb.min(axis=2) < 235)

    values, counts = np.unique(codes[candidates], return_counts=True)
    order = np.argsort(-counts)
    labels = np.zeros(codes.shape, dtype=int)
    claimed = np.zeros(codes.shape, dtype=bool)
    fills, next_id = {}, 1
    for code in values[order][counts[order] >= MIN_BLOCK_AREA]:
        fill = np.array([code >> 16, (code >> 8) & 255, code & 255])
        same = (np.abs(rgb.astype(int) - fill) <= COLOR_TOLERANCE).all(axis=2) & candidates & ~claimed
        pieces, _ = ndimage.label(same, structure=np.ones((3, 3)))
        for i, box in enumerate(ndimage.find_objects(pieces), start=1):
            piece = pieces[box] == i
            if piece.sum() < MIN_BLOCK_AREA:
                continue
            labels[box][piece] = next_id
            claimed[box][piece] = True
            fills[next_id] = fill
            next_id += 1
    return labels, fills, background


def ocr_block(rgb, labels, label_id, box, fill, background):
    pad = 3
    ys, xs = box
    y0, y1 = max(ys.start - pad, 0), ys.stop + pad
    x0, x1 = max(xs.start - pad, 0), xs.stop + pad
    py, px = np.where(labels[y0:y1, x0:x1] == label_id)

    hull = ConvexHull(np.column_stack([px, py]))
    outline = Image.new("L", (x1 - x0, y1 - y0), 0)
    ImageDraw.Draw(outline).polygon(
        [tuple(p) for p in np.column_stack([px, py])[hull.vertices]],
        fill=1,
        outline=1,
    )
    core = np.array(outline, dtype=bool)

    crop = rgb[y0:y1, x0:x1].astype(float)
    gray = crop @ GRAY
    fill_gray = float(fill @ GRAY)
    if fill_gray < 140:
        ink = np.clip((gray - fill_gray) / (255 - fill_gray), 0, 1) * core
        if background.min() < 225:
            ink = np.maximum(ink, (crop.min(axis=2) >= 235).astype(float))
    else:
        ink = np.clip((fill_gray - gray) / fill_gray, 0, 1) * core
    img = Image.fromarray((255 * (1 - ink)).astype(np.uint8))
    img = img.resize((img.width * 3, img.height * 3), Image.LANCZOS)
    img = ImageOps.expand(img, border=15, fill=255)

    text = pytesseract.image_to_string(img, config="--oem 3 --psm 6")
    return [line.strip() for line in text.splitlines() if line.strip()]


def extract_schedule(image: Image.Image):
    rgb = np.array(ImageOps.exif_transpose(image).convert("RGB"))
    col_bounds, grid_top, row_h = find_grid(rgb)
    labels, fills, background = find_blocks(rgb, col_bounds, grid_top)

    classes = []
    for label_id, box in enumerate(ndimage.find_objects(labels), start=1):
        if box is None:
            continue
        shape = labels[box] == label_id
        ys, xs = np.where(shape)

        left, right = xs <= xs.min() + 2, xs >= xs.max() - 2
        top = (ys[left].min() + ys[right].min()) / 2 + box[0].start
        bottom = (ys[left].max() + ys[right].max()) / 2 + 1 + box[0].start

        cx = (box[1].start + box[1].stop) / 2
        day_idx = int(np.searchsorted(col_bounds, cx)) - 1
        day = DAY_NAMES[day_idx] if 0 <= day_idx < len(DAY_NAMES) else "?"

        start_txt, start_min = fmt_time(y_to_hour(top, grid_top, row_h))
        end_txt, end_min = fmt_time(y_to_hour(bottom, grid_top, row_h))
        classes.append(
            {
                "day": day,
                "day_idx": day_idx,
                "start": start_txt,
                "end": end_txt,
                "start_min": start_min,
                "end_min": end_min,
                "lines": ocr_block(rgb, labels, label_id, box, fills[label_id], background),
            }
        )

    classes.sort(key=lambda c: (c["day_idx"], c["start_min"]))
    return classes


def _table_line_masks(gray, h_len, v_len):
    bw = cv2.adaptiveThreshold(gray, 255, cv2.ADAPTIVE_THRESH_MEAN_C, cv2.THRESH_BINARY_INV, 31, 12)
    kh = cv2.getStructuringElement(cv2.MORPH_RECT, (h_len, 1))
    kv = cv2.getStructuringElement(cv2.MORPH_RECT, (1, v_len))
    return (cv2.morphologyEx(bw, cv2.MORPH_OPEN, kh), cv2.morphologyEx(bw, cv2.MORPH_OPEN, kv))


def _table_deskew(rgb):
    h, w = rgb.shape[:2]
    scale = 700 / max(h, w)
    small = cv2.resize(cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY), None, fx=scale, fy=scale)
    ink = cv2.adaptiveThreshold(small, 255, cv2.ADAPTIVE_THRESH_MEAN_C, cv2.THRESH_BINARY_INV, 21, 10)
    sh, sw = ink.shape

    def sharpness(angle):
        M = cv2.getRotationMatrix2D((sw / 2, sh / 2), angle, 1.0)
        rows = cv2.warpAffine(ink, M, (sw, sh)).sum(axis=1) / 255.0
        return float((rows**2).sum())

    best = max(np.arange(-30, 30.1, 1.0), key=sharpness)
    best = max(np.arange(best - 1, best + 1.01, 0.25), key=sharpness)
    if abs(best) < 0.5:
        return rgb
    cos, sin = abs(np.cos(np.radians(best))), abs(np.sin(np.radians(best)))
    nw, nh = int(h * sin + w * cos), int(h * cos + w * sin)
    M = cv2.getRotationMatrix2D((w / 2, h / 2), best, 1.0)
    M[0, 2] += nw / 2 - w / 2
    M[1, 2] += nh / 2 - h / 2
    return cv2.warpAffine(rgb, M, (nw, nh), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)


def _table_corners(rgb):
    gray = cv2.GaussianBlur(cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY), (3, 3), 0)
    h, w = gray.shape
    horiz, vert = _table_line_masks(gray, max(15, w // 70), max(15, h // 70))
    raw = cv2.bitwise_or(horiz, vert)
    blobs = cv2.dilate(raw, np.ones((5, 5), np.uint8), iterations=2)
    n, lab, _, _ = cv2.connectedComponentsWithStats(blobs, connectivity=8)
    if n < 2:
        raise ValueError("no table found")
    counts = np.bincount(lab[raw > 0], minlength=n)
    counts[0] = 0
    best, best_score = None, (-1, -1)
    for i in np.argsort(-counts)[:6]:
        if counts[i] == 0:
            continue
        outlines, hier = cv2.findContours(
            (lab == i).astype(np.uint8) * 255, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE
        )
        holes = sum(
            1
            for k, hh in enumerate(hier[0])
            if hh[3] != -1 and cv2.contourArea(outlines[k]) > 300
        )
        if (holes, counts[i]) > best_score:
            best, best_score = i, (holes, counts[i])
    pts = np.argwhere((lab == best) & (raw > 0))[:, ::-1].astype(np.float64)
    if len(pts) > 20000:
        pts = pts[np.random.default_rng(0).choice(len(pts), 20000, replace=False)]

    best_angle, best_area = 0, None
    for angle in range(-45, 46):
        a = np.radians(angle)
        x = pts[:, 0] * np.cos(a) - pts[:, 1] * np.sin(a)
        y = pts[:, 0] * np.sin(a) + pts[:, 1] * np.cos(a)
        area = (x.max() - x.min()) * (y.max() - y.min())
        if best_area is None or area < best_area:
            best_angle, best_area = angle, area
    a = np.radians(best_angle)
    x = pts[:, 0] * np.cos(a) - pts[:, 1] * np.sin(a)
    y = pts[:, 0] * np.sin(a) + pts[:, 1] * np.cos(a)
    s, d = x + y, x - y
    idx = [s.argmin(), d.argmax(), s.argmax(), d.argmin()]
    return pts[idx].astype(np.float32)


def _table_flatten(rgb):
    tl, tr, br, bl = corners = _table_corners(rgb)
    w = int(max(np.linalg.norm(tr - tl), np.linalg.norm(br - bl)))
    h = int(max(np.linalg.norm(bl - tl), np.linalg.norm(br - tr)))
    if w < 200 or h < 150:
        raise ValueError("table too small")
    dst = np.array([[0, 0], [w - 1, 0], [w - 1, h - 1], [0, h - 1]], np.float32)
    flat = cv2.warpPerspective(
        rgb,
        cv2.getPerspectiveTransform(corners, dst),
        (w, h),
        flags=cv2.INTER_CUBIC,
        borderValue=(255, 255, 255),
    )
    return cv2.copyMakeBorder(
        flat, TABLE_PAD, TABLE_PAD, TABLE_PAD, TABLE_PAD, cv2.BORDER_CONSTANT, value=(255, 255, 255)
    )


def _table_cells(flat):
    gray = cv2.GaussianBlur(cv2.cvtColor(flat, cv2.COLOR_RGB2GRAY), (3, 3), 0)
    h, w = gray.shape
    horiz, vert = _table_line_masks(gray, max(24, w // 40), max(24, h // 30))
    raw = cv2.bitwise_or(horiz, vert)
    lines = cv2.dilate(raw, np.ones((3, 3), np.uint8))
    lines = cv2.morphologyEx(lines, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    cv2.rectangle(lines, (TABLE_PAD, TABLE_PAD), (w - 1 - TABLE_PAD, h - 1 - TABLE_PAD), 255, 3)
    n, lab, stats, _ = cv2.connectedComponentsWithStats(cv2.bitwise_not(lines), connectivity=4)
    cells = []
    for i in range(1, n):
        x, y, cw, ch, area = stats[i]
        if x <= 1 or y <= 1 or x + cw >= w - 1 or y + ch >= h - 1:
            continue
        if cw < 20 or ch < 12 or area < 300:
            continue
        cells.append({"x0": x, "y0": y, "x1": x + cw, "y1": y + ch})
    return cells, raw


def _table_read_cell(flat, lines, c, margin=3, extra_bottom=4):
    x0, y0 = c["x0"] + margin, c["y0"] + margin
    x1, y1 = c["x1"] - margin, min(c["y1"] - margin + extra_bottom, flat.shape[0])
    if x1 - x0 < 8 or y1 - y0 < 8:
        return ""
    gray = cv2.cvtColor(flat[y0:y1, x0:x1], cv2.COLOR_RGB2GRAY)
    bg = int(np.median(gray))
    gray = gray.copy()
    gray[lines[y0:y1, x0:x1] > 0] = bg
    if (gray < bg - 60).mean() < 0.01:
        return ""
    gray = cv2.resize(gray, None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC)
    gray = cv2.normalize(gray, None, 0, 255, cv2.NORM_MINMAX)
    gray = cv2.copyMakeBorder(
        gray, 12, 12, 12, 12, cv2.BORDER_CONSTANT, value=int(np.percentile(gray, 90))
    )
    text = pytesseract.image_to_string(Image.fromarray(gray), config="--oem 3 --psm 6")
    return "\n".join(l.strip() for l in text.splitlines() if l.strip())


def match_day(text):
    word = re.sub(r"[^a-z]", "", text.lower())
    if len(word) < 3:
        return None
    for i, d in enumerate(DAY_NAMES):
        if word[:3] == d[:3].lower() and len(word) <= 10:
            return i
    hit = difflib.get_close_matches(word, [d.lower() for d in DAY_NAMES], n=1, cutoff=0.7)
    return [d.lower() for d in DAY_NAMES].index(hit[0]) if hit else None


def parse_time_label(text):
    found = [int(h) + int(m) / 60 for h, m in re.findall(r"(\d{1,2})\s*[:.;]\s*(\d{2})", text)]
    return (found[0], found[1]) if len(found) >= 2 else (found[0], None) if found else None


def build_rows(time_cells):
    rows, prev_start, prev_end = [], None, None
    for c in sorted(time_cells, key=lambda c: c["y0"]):
        parsed = parse_time_label(c["text"])
        if parsed is None:
            if prev_end is None:
                continue
            start, end = prev_end, prev_end + 1
        else:
            start, end = parsed[0], parsed[1]
            if prev_start is None:
                if start < 6:
                    start += 12
            else:
                while start < prev_start - 0.01:
                    start += 12
            if end is None:
                end = start + 1
            while end <= start:
                end += 12
        rows.append((c["y0"], c["y1"], start, end))
        prev_start, prev_end = start, end
    return rows


def _table_hour_at(y, rows):
    best = min(rows, key=lambda r: 0 if r[0] <= y <= r[1] else min(abs(y - r[0]), abs(y - r[1])))
    y0, y1, start, end = best
    frac = min(max((y - y0) / max(y1 - y0, 1), 0), 1)
    return start + frac * (end - start)


def _table_fmt_time(hour):
    total = round(hour * 60 / TABLE_ROUND_MINUTES) * TABLE_ROUND_MINUTES
    h, m = divmod(total, 60)
    return f"{(h - 1) % 12 + 1}:{m:02d} {'AM' if h % 24 < 12 else 'PM'}", total


def read_table_photo(image: Image.Image):
    img = ImageOps.exif_transpose(image).convert("RGB")
    if max(img.size) > 2200:
        img.thumbnail((2200, 2200))
    flat = _table_flatten(_table_deskew(np.array(img)))
    cells, lines = _table_cells(flat)
    for c in cells:
        c["text"] = _table_read_cell(flat, lines, c)

    heads = [(match_day(c["text"].replace("\n", " ")), c) for c in cells if c["text"]]
    heads = [(d, c) for d, c in heads if d is not None]
    if len({d for d, _ in heads}) < 3:
        raise ValueError("couldn't find the day headers")
    y0m = np.median([c["y0"] for _, c in heads])
    y1m = np.median([c["y1"] for _, c in heads])
    row = sorted(
        (
            c
            for c in cells
            if abs(c["y0"] - y0m) < 10 and abs(c["y1"] - y1m) < 10 and c["x1"] - c["x0"] >= 40
        ),
        key=lambda c: c["x0"],
    )
    day_cells = row[1:]
    offsets = [d - pos for pos, cc in enumerate(day_cells) for d, c in heads if c is cc]
    if not offsets:
        raise ValueError("couldn't place the day columns")
    offset = int(np.median(offsets))
    columns = {pos + offset: cc for pos, cc in enumerate(day_cells) if 0 <= pos + offset < 7}
    header_bottom = max(c["y1"] for c in columns.values())
    first_x = min(c["x0"] for c in columns.values())

    time_cells = [
        c for c in cells if c["x1"] <= first_x + 15 and c["y0"] >= header_bottom - 5 and c["text"]
    ]
    rows = build_rows(time_cells)
    if not rows:
        raise ValueError("couldn't read the time column")

    classes = []
    for c in cells:
        if not c["text"] or c["y0"] < header_bottom - 5 or c["x1"] <= first_x + 15:
            continue
        best, best_overlap = None, 0
        for d, col in columns.items():
            overlap = min(c["x1"], col["x1"]) - max(c["x0"], col["x0"])
            if overlap > best_overlap:
                best, best_overlap = d, overlap
        if best is None or best_overlap < 0.4 * (c["x1"] - c["x0"]):
            continue
        start_txt, start_min = _table_fmt_time(_table_hour_at(c["y0"], rows))
        end_txt, end_min = _table_fmt_time(_table_hour_at(c["y1"], rows))
        classes.append(
            {
                "day": DAY_NAMES[best],
                "day_idx": best,
                "start": start_txt,
                "end": end_txt,
                "start_min": start_min,
                "end_min": end_min,
                "lines": c["text"].splitlines(),
            }
        )
    classes.sort(key=lambda c: (c["day_idx"], c["start_min"]))
    return classes


def split_lines(lines):
    if not lines:
        return "", ""
    name, rest = lines[0], list(lines[1:])
    if (
        len(rest) >= 2
        and len(rest[0]) <= 3
        and rest[0].isalpha()
        and rest[0].isupper()
        and name[-1:].isdigit()
    ):
        name, rest = f"{name} {rest[0]}", rest[1:]
    return name, " ".join(rest)


def parse_schedule_image_bytes(image_bytes: bytes) -> dict:
    """
    Runs both timetable readers on uploaded image bytes and returns blocks formatted
    for ScheduleBlockCalendar (day: 1..6 for Mon..Sat, start/end in minutes from midnight).
    """
    image = Image.open(io.BytesIO(image_bytes))
    classes, method = [], None

    for name, reader in (("table", read_table_photo), ("blocks", extract_schedule)):
        try:
            classes = reader(image)
        except pytesseract.TesseractNotFoundError:
            raise
        except Exception:
            continue
        if classes:
            method = name
            break

    blocks = []
    for c in classes:
        day_id = int(c["day_idx"]) + 1  # 0=Mon..5=Sat -> 1=Mon..6=Sat
        if day_id < 1 or day_id > 6:
            continue
        start_min = max(7 * 60, int(c["start_min"]))
        end_min = min(20 * 60, int(c["end_min"]))
        if end_min <= start_min:
            continue

        course_name, _details = split_lines(c["lines"])
        blocks.append(
            {
                "name": course_name.strip() or "Untitled Class",
                "day": day_id,
                "start": start_min,
                "end": end_min,
            }
        )

    return {"method": method, "blocks": blocks}