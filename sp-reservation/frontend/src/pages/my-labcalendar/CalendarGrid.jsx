import { useRef, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import ChevronIcon from "./ChevronIcon";
import BookingDetailsModal from "./BookingDetailsModal";
import { formatTime } from "./Utils";
import { CARD, FOCUS_RING } from "./Styles";

const NAV_BTN =
  "inline-flex cursor-pointer items-center gap-[8px] rounded-[8px] border border-[#e5e7eb] bg-[#f3f4f6] px-[14px] py-[8px] text-[13px] font-bold text-[#111] shadow-[0_1px_2px_rgba(0,0,0,0.12)] " +
  "[transition:background-color_0.15s_ease,transform_0.1s_ease] motion-reduce:transition-none hover:bg-[#e5e7eb] active:translate-y-[1px] " +
  FOCUS_RING;

const CALENDAR_WRAPPER = [
  "[--fc-border-color:#dcdfe4]",
  "[--fc-today-bg-color:#f0fdf4]",
  "[--fc-highlight-color:rgba(0,166,81,0.18)]",
  "[--fc-page-bg-color:#fff]",
  "overflow-hidden rounded-[10px] border border-[#dcdfe4]",
  "[&_.fc]:m-[-1px]",
  "[&_.fc_.fc-col-header-cell-cushion]:p-[10px_4px]",
  "[&_.fc_.fc-col-header-cell-cushion]:text-[14px]",
  "[&_.fc_.fc-col-header-cell-cushion]:font-medium",
  "[&_.fc_.fc-col-header-cell-cushion]:text-[#111]",
  "[&_.fc_.fc-col-header-cell-cushion]:no-underline",

  //added
  "[&_.fc_.fc-daygrid-day-frame]:!min-h-[400px]",
  "lg:[&_.fc_.fc-daygrid-day-frame]:!min-h-[130px]",

  "[&_.fc_.fc-daygrid-day-number]:p-[6px_8px]",
  "[&_.fc_.fc-daygrid-day-number]:text-[10px]",
  "[&_.fc_.fc-daygrid-day-number]:font-medium",
  "[&_.fc_.fc-daygrid-day-number]:text-[#374151]",
  "[&_.fc_.fc-daygrid-day-number]:no-underline",
  "[&_.fc_.fc-day-other]:bg-[#efefef]",
  "[&_.fc_.fc-day-other_.fc-daygrid-day-top]:opacity-100",
  "[&_.fc_.fc-day-other_.fc-daygrid-day-number]:text-[#9ca3af]",

  // Event pill layout
  "[&_.fc_.fc-daygrid-event]:m-[1px_3px_0]",
  "[&_.fc_.fc-daygrid-event]:p-[2px_8px]",
  "[&_.fc_.fc-daygrid-event]:border-0",
  "[&_.fc_.fc-daygrid-event]:rounded-[999px]",
  "[&_.fc_.fc-daygrid-event]:text-[9px]",
  "[&_.fc_.fc-daygrid-event]:font-semibold",
  "[&_.fc_.fc-daygrid-event]:leading-[1.2]",
  "[&_.fc_.fc-daygrid-event]:cursor-pointer",
  "[&_.fc_.fc-event-main]:text-inherit",
].join(" ");

const getStartOfToday = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

const isPastDate = (date) => {
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  return target < getStartOfToday();
};

// Every day in a FullCalendar selection. The end date is exclusive.
const datesInRange = (start, end) => {
  const dates = [];
  for (const day = new Date(start); day < end; day.setDate(day.getDate() + 1)) {
    dates.push(new Date(day));
  }
  return dates;
};

export default function CalendarGrid({
  events,
  currentUserId,
  isAdmin,
  onOpenBooking,
  onDeleteBooking,
  initialDate,
  onMonthChange,
}) {
  const calendarRef = useRef(null);
  const [title, setTitle] = useState("");
  const [selectedEvent, setSelectedEvent] = useState(null);

  const goPrev = () => calendarRef.current.getApi().prev();
  const goNext = () => calendarRef.current.getApi().next();

  // Assigns colors directly to each event so FullCalendar's default blue is never used
  const colorCodeEvent = (eventData) => {
    const isMine = eventData.extendedProps?.userId === currentUserId;
    return {
      ...eventData,
      backgroundColor: isMine ? "#fbb024" : "#00a651",
      borderColor: isMine ? "#fbb024" : "#00a651",
      textColor: isMine ? "#3d2a00" : "#ffffff",
    };
  };

  const renderEventContent = (arg) => (
    <span className="block overflow-hidden text-ellipsis whitespace-nowrap">
      {arg.event.extendedProps.ownerName}: {formatTime(arg.event.start)} -{" "}
      {formatTime(arg.event.end)}
    </span>
  );

  const handleEventClick = (info) => {
    info.jsEvent.stopPropagation();
    setSelectedEvent({
      id: info.event.id,
      title: info.event.title,
      start: info.event.start,
      end: info.event.end,
      extendedProps: info.event.extendedProps,
    });
  };

  return (
    <section className={`${CARD} mb-3.5 p-4`}>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center">
        <button
          type="button"
          className={`${NAV_BTN} justify-self-start`}
          onClick={goPrev}
        >
          <ChevronIcon direction="left" />
          Prev
        </button>

        <h3 className="m-0 text-[15px] font-bold tracking-[0.02em] uppercase">
          {title}
        </h3>

        <button
          type="button"
          className={`${NAV_BTN} justify-self-end`}
          onClick={goNext}
        >
          Next
          <ChevronIcon direction="right" />
        </button>
      </div>

      <ul className="mt-7 mb-4 flex list-none gap-5 p-0 text-[11px] font-medium text-[#4b5563]">
        <li className="flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded-xs bg-[#00a651]" />
          Others
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded-xs bg-[#fbb024]" />
          My Bookings
        </li>
      </ul>

      <div className={CALENDAR_WRAPPER}>
        <FullCalendar
          ref={calendarRef}
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          initialDate={initialDate}
          headerToolbar={false}
          firstDay={1}
          fixedWeekCount={false}
          height="auto"
          dayHeaderFormat={{ weekday: "short" }}
          dayCellContent={(arg) => String(arg.date.getDate())}
          selectable
          selectMirror
          selectAllow={(selectInfo) => !isPastDate(selectInfo.start)}
          longPressDelay={300}
          dateClick={(info) => {
            if (isPastDate(info.date)) return;
            onOpenBooking([info.date]);
          }}
          select={(info) => {
            const validDates = datesInRange(info.start, info.end).filter(
              (d) => !isPastDate(d)
            );
            if (validDates.length === 0) return;
            onOpenBooking(validDates);
          }}
          eventClick={handleEventClick}
          events={events}
          eventDataTransform={colorCodeEvent}
          eventDisplay="block"
          eventContent={renderEventContent}
          dayMaxEvents
          datesSet={(arg) => {
            setTitle(arg.view.title);
            onMonthChange?.(arg.view.currentStart);
          }}
        />
      </div>

      <BookingDetailsModal
        booking={selectedEvent}
        isMine={selectedEvent?.extendedProps?.userId === currentUserId}
        isAdmin={isAdmin}
        onDelete={onDeleteBooking}
        onClose={() => setSelectedEvent(null)}
      />
    </section>
  );
}