// for ResourceAvailabilityCard
export const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

export function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function formatTime(date) {
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatShortDate(date) {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function buildCalendarDays(year, month) {
  const firstDayOfMonth = new Date(year, month, 1);
  const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
  return cells;
}

export function getBookingsOnDate(bookings, date) {
  const target = date.toDateString();
  return bookings.filter((b) => b.start.toDateString() === target);
}

//for ResourceOverviewCard
export const OVERVIEW_STATUS_OPTIONS = [
  { value: "available", label: "Available", dot: "bg-[#00b95c]" },
  { value: "maintenance", label: "Maintenance", dot: "bg-[#f5a800]" },
  { value: "unavailable", label: "Unavailable", dot: "bg-[#dc2626]" },
];

export function buildStatDrafts(stats = []) {
  const initialStats = {};
  stats.forEach((stat, idx) => {
    const k = stat.key ?? idx;
    initialStats[k] = String(stat.value ?? "");
  });
  return initialStats;
}

export function buildOverviewPayload({
  name,
  nameDraft,
  description,
  descriptionDraft,
  hasDescription,
  stats,
  statDrafts,
}) {
  const trimmedName = nameDraft.trim();
  if (!trimmedName) return null;

  const payload = {};
  if (trimmedName !== name) {
    payload.name = trimmedName;
  }

  if (hasDescription) {
    const trimmedDesc = descriptionDraft.trim();
    if (trimmedDesc !== (description ?? "").trim()) {
      payload.description = trimmedDesc;
    }
  }

  for (let i = 0; i < stats.length; i++) {
    const stat = stats[i];
    if (!stat.key) continue;
    const raw = statDrafts[stat.key] ?? "";
    const parsed = stat.type === "number" ? Number(raw) : raw.trim();

    if (stat.type === "number") {
      if (!Number.isFinite(parsed) || parsed < (stat.min ?? 1)) return null;
    } else if (!parsed) {
      return null;
    }

    if (parsed !== stat.value) {
      payload[stat.key] = parsed;
    }
  }

  return payload;
}