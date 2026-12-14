import { useEffect, useMemo, useRef, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { DAY_START, DAY_END, formatTime, toClock } from "./ScheduleUtils";

const CALENDAR_WRAPPER = [
  "[--fc-border-color:#edf1ef]",
  "[--fc-page-bg-color:#fff]",
  "[--fc-today-bg-color:#fff]",
  "[--fc-highlight-color:rgba(0,185,92,0.22)]",

  "[&_.fc_.fc-scrollgrid]:border-0",

  // Weekday headers
  "[&_.fc_.fc-col-header-cell]:bg-[#f1f5f3]",
  "[&_.fc_.fc-col-header-cell]:py-1.5",
  "[&_.fc_.fc-col-header-cell]:border-b",
  "[&_.fc_.fc-col-header-cell]:border-[#dfe7e3]",
  "[&_.fc_.fc-col-header-cell-cushion]:text-[13px]",
  "[&_.fc_.fc-col-header-cell-cushion]:font-bold",
  "[&_.fc_.fc-col-header-cell-cushion]:text-[#5d6f66]",
  "[&_.fc_.fc-col-header-cell-cushion]:no-underline",

  // Time slots
  "[&_.fc_.fc-timegrid-slot]:h-6",
  "[&_.fc_.fc-timegrid-slot]:cursor-crosshair",
  "[&_.fc_.fc-timegrid-slot:hover]:bg-[#f2fbf6]",
  "[&_.fc_.fc-timegrid-slot-label-cushion]:text-[11px]",
  "[&_.fc_.fc-timegrid-slot-label-cushion]:text-[#7b8b83]",
  "[&_.fc_.fc-timegrid-slot-label-cushion]:pr-1.5",

  // Blocks: the name sits in the middle
  "[&_.fc_.fc-timegrid-event]:rounded-lg",
  "[&_.fc_.fc-timegrid-event]:p-[2px_6px]",
  "[&_.fc_.fc-timegrid-event]:text-[12px]",
  "[&_.fc_.fc-timegrid-event]:font-bold",
  "[&_.fc_.fc-timegrid-event_.fc-event-main]:flex",
  "[&_.fc_.fc-timegrid-event_.fc-event-main]:items-center",
  "[&_.fc_.fc-timegrid-event_.fc-event-main]:justify-center",

  // Saved blocks get an amber edge, new (unsaved) blocks get a soft shadow
  "[&_.fc_.fc-timegrid-event.cs-saved]:border-l-4",
  "[&_.fc_.fc-timegrid-event.cs-new]:shadow-[0_3px_8px_rgba(0,185,92,0.32)]",
].join(" ");

function BlockNameInput({ initial, onCommit }) {
  const [value, setValue] = useState(initial);
  const inputRef = useRef(null);
  const finished = useRef(false);
  const mountedAt = useRef(Date.now());

  useEffect(() => {
    mountedAt.current = Date.now();
    // Wait one animation frame so FullCalendar's post-drag focus reset happens first
    const frame = requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const finish = (name) => {
    if (finished.current) return;
    finished.current = true;
    onCommit(name);
  };

  const handleBlur = () => {
    // Ignore spurious blur caused by FullCalendar releasing the mouse drag
    if (Date.now() - mountedAt.current < 150) {
      requestAnimationFrame(() => inputRef.current?.focus());
      return;
    }
    finish(value);
  };

  const stop = (event) => event.stopPropagation();

  return (
    <input
      ref={inputRef}
      type="text"
      value={value}
      maxLength={30}
      placeholder="e.g. AGRI 101"
      aria-label="Course name for this block"
      onChange={(event) => setValue(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          finish(value);
        }
        if (event.key === "Escape") {
          event.preventDefault();
          finish("");
        }
      }}
      onBlur={handleBlur}
      onPointerDown={stop}
      onMouseDown={stop}
      onClick={stop}
      className="w-full max-w-37.5 rounded-md border-0 bg-white px-2 py-0.5 text-center text-[12px] font-bold text-[#13231c] shadow-[0_1px_4px_rgba(0,0,0,0.25)] outline-2 outline-[#f5a800] placeholder:font-medium placeholder:text-[#9aa8a1]"
    />
  );
}

export default function ScheduleBlockCalendar({
  blocks,
  editingId,
  onSelectRange,
  onStartEdit,
  onCommitName,
}) {
  const calendarRef = useRef(null);

  // Include isEditing inside extendedProps so FullCalendar always re-renders
  // the event content whenever editingId changes
  const events = useMemo(
    () =>
      blocks.map((block) => ({
        id: block.id,
        title: block.name,
        daysOfWeek: [block.day],
        startTime: toClock(block.start),
        endTime: toClock(block.end),
        backgroundColor: block.isNew ? "#00b95c" : "#fff1c2",
        borderColor: block.isNew ? "#00b95c" : "#f5a800",
        textColor: block.isNew ? "#ffffff" : "#6b4600",
        classNames: [block.isNew ? "cs-new" : "cs-saved"],
        extendedProps: {
          isEditing: block.id === editingId,
        },
      })),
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
        <span>Drag on a day to add a class block, then type its name</span>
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
            selectAllow={(selectInfo) => {
              const sameDay =
                selectInfo.start.getDay() === selectInfo.end.getDay();
              const endsAtMidnightNextDay =
                selectInfo.end.getHours() === 0 &&
                selectInfo.end.getMinutes() === 0 &&
                selectInfo.end - selectInfo.start <= 24 * 60 * 60 * 1000;
              return sameDay || endsAtMidnightNextDay;
            }}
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

      <p className="m-0 border-t border-[#dfe7e3] px-4 py-2.5 text-xs text-[#5d6f66]">
        Click a block to rename it. Times: {formatTime(DAY_START)} to{" "}
        {formatTime(DAY_END)}.
      </p>
    </div>
  );
}