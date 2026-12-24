// CalendarGrid.jsx
import { useRef, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import ChevronIcon from "./ChevronIcon";
import BookingDetailsModal from "./BookingDetailsModal";
import { formatTime, isPastDate, datesInRange } from "./Utils";
import { CARD, NAV_BTN, CALENDAR_WRAPPER } from "./Styles";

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