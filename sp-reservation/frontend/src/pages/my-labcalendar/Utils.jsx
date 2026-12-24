// Utils.jsx
export const formatTime = (date) =>
  date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

export const formatDate = (date) =>
  date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export const formatFullDate = (date) =>
  date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export const STORAGE_KEYS = {
  dates: "booking_selectedDates",
  equipment: "booking_prefillEquipment",
  roomId: "booking_prefillRoomId",
};

export const equipmentNamesOf = (event) =>
  event.extendedProps?.equipmentNames ?? [event.extendedProps?.equipment];

export function hydrateEvent(ev) {
  return {
    ...ev,
    start: ev.start instanceof Date ? ev.start : new Date(ev.start),
    end: ev.end instanceof Date ? ev.end : new Date(ev.end),
  };
}

export function readStoredDates() {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEYS.dates);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.map((d) => new Date(d)) : [];
  } catch {
    return [];
  }
}

export function readStoredJson(key) {
  try {
    const saved = sessionStorage.getItem(key);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function saveBookingPrefill({ dates = [], equipment = null, roomId = "" }) {
  sessionStorage.setItem(
    STORAGE_KEYS.dates,
    JSON.stringify(dates.map((d) => d.toISOString()))
  );

  if (equipment) {
    sessionStorage.setItem(STORAGE_KEYS.equipment, JSON.stringify(equipment));
  } else {
    sessionStorage.removeItem(STORAGE_KEYS.equipment);
  }

  if (roomId) {
    sessionStorage.setItem(STORAGE_KEYS.roomId, roomId);
  } else {
    sessionStorage.removeItem(STORAGE_KEYS.roomId);
  }
}

export function clearBookingStorage() {
  sessionStorage.removeItem(STORAGE_KEYS.dates);
  sessionStorage.removeItem(STORAGE_KEYS.equipment);
  sessionStorage.removeItem(STORAGE_KEYS.roomId);
}

//-------
export const CANCELLATION_REASONS = [
  "Room or equipment is unavailable",
  "Schedule conflict with an urgent lab activity",
  "Duplicate or invalid booking details",
  "Booking policy violation",
];

export function buildBookingDetailRows(booking) {
  const props = booking?.extendedProps || {};
  const equipmentList = Array.isArray(props.equipment)
    ? props.equipment.join(", ")
    : props.equipment;

  const rawPurpose =
    props.purpose ?? props.bookingPurpose ?? booking?.purpose ?? "";
  const purposeText =
    typeof rawPurpose === "string"
      ? rawPurpose.trim()
      : String(rawPurpose).trim();

  return [
    { label: "Booked By", value: props.ownerName || "Unknown User" },
    props.email && { label: "Email", value: props.email },
    {
      label: "Date",
      value: booking.start ? formatFullDate(booking.start) : "—",
    },
    {
      label: "Time",
      value:
        booking.start && booking.end
          ? `${formatTime(booking.start)} – ${formatTime(booking.end)}`
          : "—",
    },
    props.room && { label: "Room", value: props.room },
    (props.activity || booking.title) && {
      label: "Lab Activity",
      value: props.activity || booking.title,
    },
    equipmentList && { label: "Equipment", value: equipmentList },
    {
      label: "Purpose",
      value: purposeText ? (
        <span className="whitespace-pre-wrap font-normal">{purposeText}</span>
      ) : (
        <span className="font-normal text-[#9ca3af]">No details added</span>
      ),
    },
  ].filter(Boolean);
}

//---------
export const getStartOfToday = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

export const isPastDate = (date) => {
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  return target < getStartOfToday();
};

// Every day in a FullCalendar selection. The end date is exclusive.
export const datesInRange = (start, end) => {
  const dates = [];
  for (const day = new Date(start); day < end; day.setDate(day.getDate() + 1)) {
    dates.push(new Date(day));
  }
  return dates;
};