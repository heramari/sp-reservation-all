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
