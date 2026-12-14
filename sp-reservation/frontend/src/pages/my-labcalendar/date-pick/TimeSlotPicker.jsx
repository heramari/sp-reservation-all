// TimeSlotPicker.jsx
import { useState } from "react";

const HOURS = Array.from({ length: 13 }, (_, i) => i + 7);

function formatHour(hour) {
  const period = hour >= 12 ? "PM" : "AM";
  const h = hour % 12 === 0 ? 12 : hour % 12;

  return `${h}:00 ${period}`;
}

function formatDuration(start, end) {
  const duration = end - start;
  return `${duration} ${duration === 1 ? "hour" : "hours"}`;
}

export default function TimeSlotPicker({
  startHour,
  endHour,
  onChangeRange,
  bookedEvents = [],
}) {
  // The first selection is the anchor; the second completes the range.
  const [anchorHour, setAnchorHour] = useState(null);
  const [message, setMessage] = useState("");

  const hasSelection = startHour !== null && endHour !== null;

  // Check for any overlap with the full one-hour slot, including bookings
  // that start or end between whole hours.
  const getExistingBooking = (hour) =>
    bookedEvents.find((event) => {
      const slotStart = new Date(event.start);
      slotStart.setHours(hour, 0, 0, 0);

      const slotEnd = new Date(event.start);
      slotEnd.setHours(hour + 1, 0, 0, 0);

      return event.start < slotEnd && event.end > slotStart;
    });

  const isSelected = (hour) =>
    hasSelection && hour >= startHour && hour < endHour;

  const handleSelectSlot = (hour) => {
    if (getExistingBooking(hour)) return;

    // Start a new selection if no anchor exists, or if the parent
    // has cleared the selection (for example, after a room change).
    if (anchorHour === null || !hasSelection) {
      setAnchorHour(hour);
      setMessage("");
      onChangeRange(hour, hour + 1);
      return;
    }

    const firstHour = Math.min(anchorHour, hour);
    const lastHour = Math.max(anchorHour, hour);

    for (let currentHour = firstHour; currentHour <= lastHour; currentHour++) {
      if (getExistingBooking(currentHour)) {
        setMessage(
          "That range includes a reserved time. Choose a different slot."
        );
        return;
      }
    }

    onChangeRange(firstHour, lastHour + 1);
    setAnchorHour(null);
    setMessage("");
  };

  return (
    <section aria-labelledby="time-picker-heading">
      <div className="mb-3">
        <h3
          id="time-picker-heading"
          className="m-0 text-sm font-semibold text-slate-900"
        >
          Select a time
        </h3>

        <p id="time-picker-instructions" className="mb-0 mt-1 text-xs text-slate-600">
          Select a slot, then select another to extend your booking.
          After completing a range, select a slot to start over.
        </p>
      </div>

      {/* Explicit start and end make the selected range easy to verify. */}
      <div
        className="mb-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3"
        aria-live="polite"
      >
        {hasSelection ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="m-0 text-xs font-medium text-green-800">
                Selected time
              </p>

              <p className="mb-0 mt-1 text-sm font-bold text-green-900">
                {formatHour(startHour)} – {formatHour(endHour)}
              </p>
            </div>

            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-green-800">
              {formatDuration(startHour, endHour)}
            </span>
          </div>
        ) : (
          <p className="m-0 text-sm text-green-900">
            No time selected
          </p>
        )}
      </div>

      {message && (
        <p
          role="alert"
          className="mb-3 mt-0 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
        >
          {message}
        </p>
      )}

      <div
        role="group"
        aria-labelledby="time-picker-heading"
        aria-describedby="time-picker-instructions"
        className="overflow-hidden rounded-lg border border-slate-200 bg-white"
      >
        {HOURS.map((hour) => {
          const booking = getExistingBooking(hour);
          const selected = isSelected(hour);
          const timeRange = `${formatHour(hour)} – ${formatHour(hour + 1)}`;

          return (
            <button
              key={hour}
              type="button"
              disabled={Boolean(booking)}
              aria-pressed={selected}
              onClick={() => handleSelectSlot(hour)}
              className={
                "flex min-h-12 w-full items-center justify-between gap-3 " +
                "border-0 border-b border-solid border-slate-200 px-4 py-3 " +
                "text-left text-sm last:border-b-0 " +
                "focus-visible:relative focus-visible:z-10 " +
                "focus-visible:outline" +
                "focus-visible:outline-offset-2 focus-visible:outline-sky-700 " +
                (booking
                  ? "cursor-not-allowed bg-slate-100 text-slate-500"
                  : selected
                    ? "cursor-pointer bg-green-50 text-green-900 hover:bg-green-100"
                    : "cursor-pointer bg-white text-slate-800 hover:bg-slate-50")
              }
            >
              <span className="font-semibold">{timeRange}</span>

              <span
                className={
                  "shrink-0 text-xs " +
                  (selected ? "font-semibold text-green-800" : "text-slate-500")
                }
              >
                {booking ? (
                  booking.extendedProps?.ownerName
                    ? `Reserved (${booking.extendedProps.ownerName})`
                    : "Reserved"
                ) : selected ? (
                  "Selected"
                ) : (
                  "Available"
                )}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
