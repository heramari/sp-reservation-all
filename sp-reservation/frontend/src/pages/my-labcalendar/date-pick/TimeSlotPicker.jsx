import { useMemo, useRef, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";

const MIN_START_MINUTES = 7 * 60; // 7:00 AM
const MAX_END_MINUTES = 19 * 60; // 7:00 PM
const STEP_MINUTES = 30;

function toMinutesOfDay(date) {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  if (hours === 0 && minutes === 0 && date.getTime() > 0) {
    // Handle midnight end-of-day selections cleanly if they cross 24:00
    return 24 * 60;
  }
  return hours * 60 + minutes;
}

function formatMinutes(totalMinutes, { lowercase = false } = {}) {
  const clamped = ((totalMinutes % 1440) + 1440) % 1440;
  const hour24 = Math.floor(clamped / 60);
  const mins = clamped % 60;
  const isPm = hour24 >= 12;
  const period = lowercase ? (isPm ? "pm" : "am") : isPm ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${String(mins).padStart(2, "0")} ${period}`;
}

function formatDuration(startMinutes, endMinutes) {
  const diff = endMinutes - startMinutes;
  if (diff === 30) return "30 mins";
  const hours = diff / 60;
  if (Number.isInteger(hours)) {
    return `${hours} ${hours === 1 ? "hour" : "hours"}`;
  }
  return `${hours} hours`;
}

function formatShortDuration(startMinutes, endMinutes) {
  const diff = endMinutes - startMinutes;
  if (diff === 30) return "30m";
  const hours = diff / 60;
  return Number.isInteger(hours) ? `${hours}${hours === 1 ? "hr" : "hrs"}` : `${hours}hrs`;
}

function isClassBlock(ev) {
  const title = ev.title || "";
  return (
    ev.id?.startsWith("class-block") ||
    title.startsWith("Class ·") ||
    title.startsWith("Class -")
  );
}

function mergeContinuousEvents(events, currentUserId) {
  const normalized = events
    .map((ev, index) => {
      const start = ev.start instanceof Date ? ev.start : new Date(ev.start);
      const end = ev.end instanceof Date ? ev.end : new Date(ev.end);
      const classBlock = isClassBlock(ev);
      const title = ev.extendedProps?.ownerName
        ? `Reserved · ${ev.extendedProps.ownerName}`
        : ev.title || "Reserved";

      return {
        id: ev.id || `booked-${index}`,
        title,
        start,
        end,
        startMs: start.getTime(),
        endMs: end.getTime(),
        classBlock,
        userId: ev.extendedProps?.userId,
      };
    })
    .filter(
      (ev) => !Number.isNaN(ev.startMs) && !Number.isNaN(ev.endMs) && ev.endMs > ev.startMs
    )
    .sort((a, b) => a.startMs - b.startMs || a.endMs - b.endMs);

  const merged = [];

  for (const item of normalized) {
    const prev = merged[merged.length - 1];
    const canMerge =
      prev &&
      prev.classBlock === item.classBlock &&
      prev.title === item.title &&
      prev.userId === item.userId &&
      prev.endMs === item.startMs;

    if (canMerge) {
      prev.end = item.end;
      prev.endMs = item.endMs;
    } else {
      merged.push({ ...item });
    }
  }

  return merged.map((ev) => ({
    id: ev.id,
    title: ev.title,
    start: ev.start,
    end: ev.end,
    classNames: [ev.classBlock ? "slot-event-class" : "slot-event-booked"],
    editable: false,
    overlap: false,
    extendedProps: {
      isMine: currentUserId ? ev.userId === currentUserId : false,
    },
  }));
}

export default function TimeSlotPicker({
  selectedDate,
  startHour,
  endHour,
  startMinutes: startMinutesProp,
  endMinutes: endMinutesProp,
  onChangeRange,
  bookedEvents = [],
  currentUserId,
}) {
  const calendarRef = useRef(null);
  const [message, setMessage] = useState("");

  // Accept either explicit minutes props or legacy hour props (e.g. 7 -> 420)
  const resolvedStartMinutes =
    typeof startMinutesProp === "number"
      ? startMinutesProp
      : typeof startHour === "number"
        ? startHour * 60
        : null;
  const resolvedEndMinutes =
    typeof endMinutesProp === "number"
      ? endMinutesProp
      : typeof endHour === "number"
        ? endHour * 60
        : null;

  const hasSelection = resolvedStartMinutes !== null && resolvedEndMinutes !== null;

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
    const existing = mergeContinuousEvents(bookedEvents, currentUserId);

    if (hasSelection) {
      const selStart = new Date(activeDay);
      selStart.setHours(
        Math.floor(resolvedStartMinutes / 60),
        resolvedStartMinutes % 60,
        0,
        0
      );

      const selEnd = new Date(activeDay);
      selEnd.setHours(
        Math.floor(resolvedEndMinutes / 60),
        resolvedEndMinutes % 60,
        0,
        0
      );

      existing.push({
        id: "current-selection",
        title: `${formatMinutes(resolvedStartMinutes, { lowercase: true })} - ${formatMinutes(resolvedEndMinutes, { lowercase: true })} (${formatShortDuration(resolvedStartMinutes, resolvedEndMinutes)})`,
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
  }, [
    bookedEvents,
    currentUserId,
    hasSelection,
    activeDay,
    resolvedStartMinutes,
    resolvedEndMinutes,
  ]);

  const applyRangeFromDates = (startDate, endDate) => {
    const pickedStart = toMinutesOfDay(startDate);
    let pickedEnd = toMinutesOfDay(endDate);
    if (pickedEnd === 0 && endDate > startDate) pickedEnd = 24 * 60;

    if (
      pickedEnd - pickedStart < STEP_MINUTES ||
      pickedStart < MIN_START_MINUTES ||
      pickedEnd > MAX_END_MINUTES
    ) {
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
          --fc-highlight-color: rgba(0, 166, 81, 0.12);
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
          height: 1.65rem;
          cursor: pointer;
          transition: background-color 0.15s ease;
        }
        .clean-slot-picker .fc-timegrid-slot-lane {
          position: relative;
        }
        .clean-slot-picker .fc-timegrid-slot-lane:hover {
          background-color: #f0fdf4;
        }
        .clean-slot-picker .fc-timegrid-slot-lane:hover::after {
          content: "Click or drag to select";
          position: absolute;
          right: 14px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 0.72rem;
          font-weight: 500;
          color: #15803d;
          opacity: 0.75;
          pointer-events: none;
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
          left: 6px !important;
          right: 6px !important;
          margin: 0 !important;
        }
        .clean-slot-picker .fc-timegrid-event {
          margin: 0 !important;
          height: 100%;
        }
        .clean-slot-picker .slot-event-selected {
          background-color: #ecfdf5 !important;
          border: 2px solid #00a651 !important;
          border-radius: 10px !important;
          box-shadow: 0 4px 12px rgba(0, 166, 81, 0.16);
          padding: 4px 12px;
          cursor: grab;
          transition: box-shadow 0.15s ease, background-color 0.15s ease;
        }
        .clean-slot-picker .slot-event-selected:hover {
          background-color: #dcfce7 !important;
          box-shadow: 0 6px 16px rgba(0, 166, 81, 0.22);
        }
        .clean-slot-picker .slot-event-selected:active,
        .clean-slot-picker .fc-event-dragging.slot-event-selected {
          cursor: grabbing !important;
          box-shadow: 0 10px 24px rgba(0, 166, 81, 0.28);
        }
        .clean-slot-picker .slot-event-selected .fc-event-main {
          color: #065f46 !important;
          font-weight: 700;
          font-size: 0.8rem;
          display: flex;
          align-items: center;
          gap: 8px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .clean-slot-picker .slot-event-selected .fc-event-main::before {
          content: "⋮⋮";
          letter-spacing: -2px;
          font-size: 0.85rem;
          color: #059669;
          flex-shrink: 0;
        }
        .clean-slot-picker .slot-event-selected .fc-event-title {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .clean-slot-picker .slot-event-selected .fc-event-resizer-start,
        .clean-slot-picker .slot-event-selected .fc-event-resizer-end {
          height: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: ns-resize;
        }
        .clean-slot-picker .slot-event-selected .fc-event-resizer-start::after,
        .clean-slot-picker .slot-event-selected .fc-event-resizer-end::after {
          content: "";
          display: block;
          width: 44px;
          height: 3px;
          border-radius: 9999px;
          background-color: #059669;
          opacity: 0.85;
        }
        .clean-slot-picker .slot-event-class,
        .clean-slot-picker .slot-event-booked {
          background-color: #f8fafc !important;
          border: 1px solid #cbd5e1 !important;
          border-radius: 10px !important;
          padding: 6px 12px;
          cursor: not-allowed;
        }
        .clean-slot-picker .slot-event-class .fc-event-main,
        .clean-slot-picker .slot-event-booked .fc-event-main {
          color: #475569 !important;
          font-size: 0.78rem;
          font-weight: 500;
          display: flex;
          align-items: center;
        }
      `}</style>

      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div>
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
            Click or drag across open slots (30-min increments) to pick a time.
          </p>
        </div>

        {hasSelection && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
            {formatDuration(resolvedStartMinutes, resolvedEndMinutes)} selected
          </span>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        {hasSelection
          ? `Selected time: ${formatMinutes(resolvedStartMinutes)} to ${formatMinutes(resolvedEndMinutes)}, ${formatDuration(resolvedStartMinutes, resolvedEndMinutes)}.`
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
          slotDuration="00:30:00"
          snapDuration="00:30:00"
          slotLabelInterval="01:00:00"
          slotLabelContent={(arg) => {
            const startMin = toMinutesOfDay(arg.date);
            return `${formatMinutes(startMin)} – ${formatMinutes(startMin + 60)}`;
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