// TimeSlotPicker.jsx
import { useMemo, useRef, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";

function formatHour(hour) {
  const period = hour >= 12 ? "PM" : "AM";
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h}:00 ${period}`;
}

function formatHourLower(hour) {
  const period = hour >= 12 ? "pm" : "am";
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h}:00 ${period}`;
}

function formatDuration(start, end) {
  const duration = end - start;
  return `${duration} ${duration === 1 ? "hour" : "hours"}`;
}

function formatShortDuration(start, end) {
  const duration = end - start;
  return `${duration}${duration === 1 ? "hr" : "hrs"}`;
}

export default function TimeSlotPicker({
  selectedDate,
  startHour,
  endHour,
  onChangeRange,
  bookedEvents = [],
}) {
  const calendarRef = useRef(null);
  const [message, setMessage] = useState("");

  const hasSelection = startHour !== null && endHour !== null;

  const activeDay = useMemo(() => {
    if (selectedDate) {
      const d = new Date(selectedDate);
      if (!Number.isNaN(d.getTime())) return d;
    }
    if (bookedEvents.length > 0 && bookedEvents[0].start) {
      const d = new Date(bookedEvents[0].start);
      if (!Number.isNaN(d.getTime())) return d;
    }
    return new Date();
  }, [selectedDate, bookedEvents]);

  const calendarEvents = useMemo(() => {
    const existing = bookedEvents.map((ev, index) => ({
      id: ev.id || `booked-${index}`,
      title: ev.extendedProps?.ownerName
        ? `Reserved · ${ev.extendedProps.ownerName}`
        : ev.title || "Reserved",
      start: ev.start,
      end: ev.end,
      classNames: ["slot-event-booked"],
      editable: false,
      overlap: false,
    }));

    if (hasSelection) {
      const selStart = new Date(activeDay);
      selStart.setHours(startHour, 0, 0, 0);

      const selEnd = new Date(activeDay);
      selEnd.setHours(endHour, 0, 0, 0);

      existing.push({
        id: "current-selection",
        title: `${formatHourLower(startHour)} - ${formatHourLower(endHour)} (${formatShortDuration(startHour, endHour)})`,
        start: selStart,
        end: selEnd,
        classNames: ["slot-event-selected"],
        editable: true,
        startEditable: true,
        durationEditable: true,
        overlap: false,
      });
    }

    return existing;
  }, [bookedEvents, hasSelection, activeDay, startHour, endHour]);

  const applyRangeFromDates = (startDate, endDate) => {
    const pickedStart = startDate.getHours();
    const pickedEnd = endDate.getHours() === 0 ? 24 : endDate.getHours();

    if (pickedEnd <= pickedStart || pickedStart < 7 || pickedEnd > 19) {
      return false;
    }

    setMessage("");
    onChangeRange(pickedStart, pickedEnd);
    return true;
  };

  const handleSelect = (selectInfo) => {
    calendarRef.current?.getApi()?.unselect();
    applyRangeFromDates(selectInfo.start, selectInfo.end);
  };

  const handleEventResize = (resizeInfo) => {
    if (resizeInfo.event.id !== "current-selection") return;
    const ok = applyRangeFromDates(resizeInfo.event.start, resizeInfo.event.end);
    if (!ok) resizeInfo.revert();
  };

  const handleEventDrop = (dropInfo) => {
    if (dropInfo.event.id !== "current-selection") return;
    const ok = applyRangeFromDates(dropInfo.event.start, dropInfo.event.end);
    if (!ok) dropInfo.revert();
  };

  return (
    <section aria-labelledby="time-picker-heading">
      <style>{`
        .clean-slot-picker .fc {
          --fc-border-color: #eef2f6;
          --fc-today-bg-color: transparent;
          --fc-highlight-color: rgba(0, 166, 81, 0.10);
          font-family: inherit;
        }
        .clean-slot-picker .fc-theme-standard .fc-scrollgrid,
        .clean-slot-picker .fc-theme-standard td,
        .clean-slot-picker .fc-theme-standard th {
          border-color: #eef2f6;
        }
        .clean-slot-picker .fc-theme-standard .fc-scrollgrid {
          border: none;
        }
        .clean-slot-picker .fc-timegrid-slot {
          height: 2.75rem;
          cursor: pointer;
          transition: background-color 0.15s ease;
        }
        .clean-slot-picker .fc-timegrid-slot-lane:hover {
          background-color: #f8fafc;
        }
        .clean-slot-picker .fc-timegrid-axis,
        .clean-slot-picker .fc-timegrid-slot-label {
          width: 145px !important;
          min-width: 145px !important;
          background-color: #fafbfc;
          vertical-align: middle !important;
        }
        .clean-slot-picker .fc-timegrid-slot-label-frame {
          text-align: center !important;
        }
        .clean-slot-picker .fc-timegrid-slot-label-cushion {
          font-size: 0.75rem;
          font-weight: 600;
          color: #475569;
          padding: 0 10px !important;
          white-space: nowrap;
        }
        .clean-slot-picker .fc-timegrid-col-events {
          margin: 0 !important;
        }
        .clean-slot-picker .fc-timegrid-event-harness,
        .clean-slot-picker .fc-timegrid-event-harness-inset {
          left: 4px !important;
          right: 4px !important;
          margin: 0 !important;
        }
        .clean-slot-picker .fc-timegrid-event {
          margin: 2px 0 !important;
        }
        .clean-slot-picker .slot-event-selected {
          background-color: #ecfdf5 !important;
          border: 1.5px solid #00a651 !important;
          border-radius: 10px !important;
          box-shadow: 0 2px 8px rgba(0, 166, 81, 0.12);
          padding: 2px 12px;
          cursor: grab;
        }
        .clean-slot-picker .slot-event-selected:active {
          cursor: grabbing;
        }
        .clean-slot-picker .slot-event-selected .fc-event-main {
          color: #065f46 !important;
          font-weight: 700;
          font-size: 0.8rem;
          display: flex;
          align-items: center;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .clean-slot-picker .slot-event-selected .fc-event-title {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .clean-slot-picker .slot-event-selected .fc-event-resizer-end::after {
          content: "";
          display: block;
          width: 32px;
          height: 4px;
          margin: 0 auto;
          border-radius: 9999px;
          background-color: #00a651;
          opacity: 0.65;
        }
        .clean-slot-picker .slot-event-booked {
          background-color: #f1f5f9 !important;
          border: 1px solid #cbd5e1 !important;
          border-radius: 10px !important;
          padding: 2px 12px;
          cursor: not-allowed;
        }
        .clean-slot-picker .slot-event-booked .fc-event-main {
          color: #64748b !important;
          font-size: 0.78rem;
          font-weight: 500;
          display: flex;
          align-items: center;
        }
      `}</style>

      <div className="mb-3">
        <h3
          id="time-picker-heading"
          className="m-0 text-sm font-semibold text-slate-900"
        >
          Select a time
        </h3>

        <p
          id="time-picker-instructions"
          className="mb-0 mt-1 text-xs text-slate-600"
        >
          Drag across empty slots, or drag the bottom edge of the green card to
          adjust hours.
        </p>
      </div>

      {/* Screen-reader live status without duplicating the visual card */}
      <p className="sr-only" aria-live="polite">
        {hasSelection
          ? `Selected time: ${formatHour(startHour)} to ${formatHour(endHour)}, ${formatDuration(startHour, endHour)}.`
          : "No time selected."}
      </p>

      {message && (
        <p
          role="alert"
          className="mb-3 mt-0 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
        >
          {message}
        </p>
      )}

      <div className="clean-slot-picker overflow-hidden rounded-xl border border-slate-200 bg-white">
        <FullCalendar
          ref={calendarRef}
          key={activeDay.toDateString()}
          plugins={[timeGridPlugin, interactionPlugin]}
          initialView="timeGridDay"
          initialDate={activeDay}
          headerToolbar={false}
          dayHeaders={false}
          allDaySlot={false}
          displayEventTime={false}
          slotMinTime="07:00:00"
          slotMaxTime="19:00:00"
          slotDuration="01:00:00"
          snapDuration="01:00:00"
          slotLabelContent={(arg) => {
            const hour = arg.date.getHours();
            return `${formatHour(hour)} – ${formatHour(hour + 1)}`;
          }}
          height="auto"
          selectable={true}
          selectMirror={true}
          selectOverlap={false}
          eventOverlap={false}
          editable={true}
          eventResizableFromStart={true}
          selectLongPressDelay={0}
          eventLongPressDelay={0}
          events={calendarEvents}
          select={handleSelect}
          eventResize={handleEventResize}
          eventDrop={handleEventDrop}
        />
      </div>
    </section>
  );
}