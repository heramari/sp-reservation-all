// ScheduleBlockCalendar.jsx
import { useMemo, useRef } from "react";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import BlockNameInput from "./BlockNameInput";
import { CALENDAR_WRAPPER } from "./ScheduleStyles";
import {
  DAY_START,
  DAY_END,
  mapBlocksToEvents,
  isSingleDaySelection,
} from "./ScheduleUtils";

export default function ScheduleBlockCalendar({
  blocks,
  editingId,
  onSelectRange,
  onStartEdit,
  onCommitName,
}) {
  const calendarRef = useRef(null);

  const events = useMemo(
    () => mapBlocksToEvents(blocks, editingId),
    [blocks, editingId]
  );

  const handleSelect = (info) => {
    const day = info.start.getDay();
    const start = Math.max(
      DAY_START,
      info.start.getHours() * 60 + info.start.getMinutes()
    );
    const rawEnd = info.end.getHours() * 60 + info.end.getMinutes();
    const end = Math.min(DAY_END, rawEnd === 0 ? DAY_END : rawEnd);

    calendarRef.current?.getApi().unselect();

    if (end > start) {
      onSelectRange({ day, start, end });
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-[#dfe7e3] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#e8f7ef] px-4 py-3 text-[13px] font-semibold text-[#13231c]">
        <span>
          Drag on a day to add a class block, then type its name. Press Enter when done.
        </span>
        <span
          className="rounded-full bg-[#00b95c] px-3 py-1 text-xs text-white"
          aria-live="polite"
        >
          {blocks.length} {blocks.length === 1 ? "block" : "blocks"}
        </span>
      </div>

      <div className={`overflow-x-auto ${CALENDAR_WRAPPER}`}>
        <div className="min-w-110">
          <FullCalendar
            ref={calendarRef}
            plugins={[timeGridPlugin, interactionPlugin]}
            initialView="timeGridWeek"
            headerToolbar={false}
            firstDay={1}
            hiddenDays={[0]}
            allDaySlot={false}
            slotMinTime="07:00:00"
            slotMaxTime="20:00:00"
            slotDuration="00:30:00"
            slotLabelInterval="02:00:00"
            slotLabelFormat={{
              hour: "numeric",
              minute: "2-digit",
              hour12: true,
            }}
            dayHeaderFormat={{ weekday: "short" }}
            height="auto"
            selectable
            selectMirror
            selectOverlap={false}
            selectAllow={isSingleDaySelection}
            select={handleSelect}
            events={events}
            eventClick={(arg) => {
              if (!arg.event.extendedProps?.isEditing) {
                onStartEdit(arg.event.id);
              }
            }}
            eventContent={(arg) =>
              arg.event.extendedProps?.isEditing ? (
                <BlockNameInput
                  key={arg.event.id}
                  initial={arg.event.title}
                  onCommit={(name) => onCommitName(arg.event.id, name)}
                />
              ) : (
                <span className="block truncate text-center">
                  {arg.event.title}
                </span>
              )
            }
          />
        </div>
      </div>
    </div>
  );
}