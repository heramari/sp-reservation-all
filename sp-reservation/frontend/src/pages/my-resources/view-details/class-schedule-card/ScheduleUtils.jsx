//ScheduleUtils.jsx
import api, { getErrorMessage } from "../../../../api/client";

export const DAYS = [
  { id: 1, label: "Mon" },
  { id: 2, label: "Tue" },
  { id: 3, label: "Wed" },
  { id: 4, label: "Thu" },
  { id: 5, label: "Fri" },
  { id: 6, label: "Sat" },
];

export const DAY_START = 7 * 60; // 7:00 AM
export const DAY_END = 20 * 60; // 8:00 PM
export const SLOT_MINUTES = 30;

export const dayLabel = (dayId) => DAYS.find((day) => day.id === dayId)?.label ?? "";

// 24-hour "HH:MM", which FullCalendar's recurring events need
export const toClock = (minutes) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

// 12-hour "1:30 PM", used on screen and in saved data
export const formatTime = (minutes) => {
  const hour = Math.floor(minutes / 60);
  const minute = String(minutes % 60).padStart(2, "0");
  return `${hour % 12 || 12}:${minute} ${hour >= 12 ? "PM" : "AM"}`;
};

// "1:30 PM" (or "13:30") back to minutes after midnight
export const toMinutes = (text) => {
  const [, hour, minute, period] = /^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i.exec(text) ?? [];
  if (hour === undefined) return null;

  let hours = Number(hour);
  if (period) {
    hours = (hours % 12) + (period.toUpperCase() === "PM" ? 12 : 0);
  }
  return hours * 60 + Number(minute);
};

// A block is one class meeting: one course, one day, one time range.
//   { id, name, day, start, end, isNew }
// A saved schedule can cover several days (daysOfWeek: [1, 3, 5]),
// so it becomes one block per day while you edit.
export function expandSchedules(schedules) {
  return schedules.flatMap((item, index) => {
    const start = toMinutes(item.startTime);
    const end = toMinutes(item.endTime);
    if (start === null || end === null) return [];

    return (item.daysOfWeek ?? []).map((day) => ({
      id: `saved-${index}-${day}`,
      name: item.className,
      day,
      start,
      end,
      isNew: false,
    }));
  });
}

// The reverse: blocks with the same course name and time are merged
// into one saved schedule that covers several days.
export function groupBlocks(blocks, roomId) {
  const groups = new Map();

  for (const block of blocks) {
    const name = block.name.trim();
    const key = `${name.toLowerCase()}|${block.start}|${block.end}`;

    if (!groups.has(key)) {
      groups.set(key, { name, start: block.start, end: block.end, days: [] });
    }
    groups.get(key).days.push(block.day);
  }

  return [...groups.values()].map((group) => ({
    roomId,
    className: group.name,
    daysOfWeek: group.days.sort((a, b) => a - b),
    startTime: formatTime(group.start),
    endTime: formatTime(group.end),
  }));
}

// A short text that changes whenever the blocks change (used to detect unsaved edits)
export const signature = (blocks) =>
  blocks
    .map((block) => `${block.day}|${block.start}|${block.end}|${block.name.trim()}`)
    .sort()
    .join(";");


// for ClassBlocksList ----
export const DAY_LABELS = Object.fromEntries(DAYS.map((d) => [d.id, d.label]));

export function countUniqueCourses(blocks = []) {
  return new Set(
    blocks.map((b) => b.name.trim().toLowerCase()).filter(Boolean)
  ).size;
}

// for ClassScheduleCard ----
export const SCHEDULE_TABS = (icons) => [
  { id: "form", label: "Schedule Calendar Form", icon: icons.calendar },
  { id: "upload", label: "Upload Schedule", icon: icons.upload },
];

export function hydrateParsedBlocks(parsedBlocks, getNextId) {
  return parsedBlocks.map((b) => ({
    id: `ocr-${getNextId()}`,
    name: b.name || "",
    day: b.day,
    start: b.start,
    end: b.end,
    isNew: true,
  }));
}

// for ScheduleBlockCalendar ----
export function mapBlocksToEvents(blocks, editingId) {
  return blocks.map((block) => ({
    id: block.id,
    title: block.name,
    daysOfWeek: [block.day],
    startTime: toClock(block.start),
    endTime: toClock(block.end),
    backgroundColor: block.isNew ? "#00b95c" : "#fff1c2",
    borderColor: block.isNew ? "#00b95c" : "#f5a800",
    textColor: block.isNew ? "#ffffff" : "#6b4600",
    classNames: [block.isNew ? "cs-new" : "cs-saved"],
    extendedProps: { isEditing: block.id === editingId },
  }));
}

export function isSingleDaySelection(selectInfo) {
  const sameDay = selectInfo.start.getDay() === selectInfo.end.getDay();
  const endsAtMidnightNextDay =
    selectInfo.end.getHours() === 0 &&
    selectInfo.end.getMinutes() === 0 &&
    selectInfo.end - selectInfo.start <= 24 * 60 * 60 * 1000;
  return sameDay || endsAtMidnightNextDay;
}

// for ScheduleConflictModal ----
export function formatConflictRange(startIso, endIso) {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const date = start.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const sTime = start.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  const eTime = end.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${date} · ${sTime} – ${eTime}`;
}

// for ScheduleUpload ----
export async function parseScheduleImage(file) {
  const form = new FormData();
  form.append("file", file);

  try {
    const { data } = await api.post("/class-schedules/parse-image", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data.blocks || [];
  } catch (err) {
    throw new Error(
      getErrorMessage(err, "Could not read a schedule from that image.")
    );
  }
}