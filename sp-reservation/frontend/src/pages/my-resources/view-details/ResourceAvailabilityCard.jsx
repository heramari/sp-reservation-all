//ResourceAvailabilityCard.jsx

import { useMemo, useState } from "react";
import { CARD, FOCUS_RING } from "./Styles";

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

function formatTime(date) {
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatShortDate(date) {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function ResourceAvailabilityCard({
  title = "Availability Calendar",
  resourceName,
  resourceNoun = "resource", // "room" | "equipment"
  bookings = [],
  onBookNow,
}) {
  const today = useMemo(() => new Date(), []);
  const [viewDate, setViewDate] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedDate, setSelectedDate] = useState(today);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(year, month, 1);
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
    return cells;
  }, [year, month]);

  const bookingsOnDate = (date) =>
    bookings.filter((b) => b.start.toDateString() === date.toDateString());

  const selectedDayBookings = useMemo(
    () => bookingsOnDate(selectedDate).sort((a, b) => a.start - b.start),
    [bookings, selectedDate]
  );

  const isToday = selectedDate.toDateString() === today.toDateString();

  return (
    <section className={`${CARD} overflow-hidden`}>
      <div className="border-b border-[#dfe7e3] bg-white px-6 py-5">
        <h3 className="m-0 text-[20px] font-bold text-[#13231c]">{title}</h3>
        <p className="m-0 mt-1.5 text-[14px] text-[#5d6f66]">
            Check booked hours and reserve{" "}
            <strong>{resourceName || `this ${resourceNoun}`}</strong> on an open date.
        </p>
    </div>

      <div className="grid grid-cols-[300px_1fr] max-md:grid-cols-1">
        {/* Left: Mini Month Calendar */}
        <div className="border-r border-[#e5e7eb] bg-[#f9fafb] p-4 max-md:border-r-0 max-md:border-b">
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setViewDate(new Date(year, month - 1, 1))}
              className={`cursor-pointer rounded-md border border-[#e5e7eb] bg-white px-2 py-1 text-[11px] font-bold text-[#374151] hover:bg-[#f3f4f6] ${FOCUS_RING}`}
              aria-label="Previous month"
            >
              ‹
            </button>
            <span className="text-[12px] font-bold text-[#111]">
              {viewDate.toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </span>
            <button
              type="button"
              onClick={() => setViewDate(new Date(year, month + 1, 1))}
              className={`cursor-pointer rounded-md border border-[#e5e7eb] bg-white px-2 py-1 text-[11px] font-bold text-[#374151] hover:bg-[#f3f4f6] ${FOCUS_RING}`}
              aria-label="Next month"
            >
              ›
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-[#6b7280]">
            {WEEKDAYS.map((day, idx) => (
              <span key={idx} className="py-1">
                {day}
              </span>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1">
            {calendarDays.map((dateObj, idx) => {
              if (!dateObj) return <div key={`empty-${idx}`} />;

              const isSelected =
                dateObj.toDateString() === selectedDate.toDateString();
              const hasEvents = bookingsOnDate(dateObj).length > 0;

              return (
                <button
                  key={dateObj.toISOString()}
                  type="button"
                  onClick={() => setSelectedDate(dateObj)}
                  className={`relative flex h-8 cursor-pointer flex-col items-center justify-center rounded-md border-0 text-[11px] font-medium transition-colors ${FOCUS_RING} ${
                    isSelected
                      ? "bg-[#00b95c] font-bold text-white"
                      : "bg-white text-[#1f2937] hover:bg-[#dcfce7]"
                  }`}
                >
                  <span>{dateObj.getDate()}</span>
                  {hasEvents && (
                    <span
                      className={`mt-0.5 h-1 w-1 rounded-full ${
                        isSelected ? "bg-white" : "bg-[#00a651]"
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Date Schedule & Book Now */}
        <div className="flex flex-col justify-between p-5">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="text-[13px] font-bold text-[#111]">
                {formatShortDate(selectedDate)}
              </span>
              {isToday && (
                <span className="rounded-full bg-[#f0fdf4] px-2 py-0.5 text-[10px] font-semibold text-[#00a651]">
                  Today
                </span>
              )}
            </div>

            {selectedDayBookings.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[#e5e7eb] bg-[#f9fafb] px-4 py-6 text-center text-[12px] text-[#6b7280]">
                No bookings for {resourceName} on this date.
              </p>
            ) : (
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {selectedDayBookings.map((b) => (
                  <li
                    key={b.id}
                    className="flex items-center justify-between rounded-lg bg-[#f3f4f6] px-3.5 py-2.5 text-[12px] text-[#1f2937]"
                  >
                    <span className="font-semibold">
                      {b.extendedProps.ownerName}
                    </span>
                    <span className="text-[#4b5563]">
                      {formatTime(b.start)} – {formatTime(b.end)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-5 flex items-center justify-end gap-3 border-t border-[#f1f5f9] pt-4">
            <span className="text-[12px] text-[#4b5563]">
              Book this {resourceNoun} for{" "}
              {isToday ? "today" : formatShortDate(selectedDate)}?
            </span>
            <button
              type="button"
              onClick={() => onBookNow(selectedDate)}
              className={`cursor-pointer rounded-lg border-0 bg-[#00b95c] px-4 py-2 text-[12px] font-bold text-white transition-colors hover:bg-[#00a651] ${FOCUS_RING}`}
            >
              Book Now
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}