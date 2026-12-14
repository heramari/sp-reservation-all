import { useMemo, useState } from "react";
import PageHeader from "../page-headers/LabCalendarHeader";
import { PLACEHOLDER_EVENTS, PLACEHOLDER_USER_ID } from "./Data";
import { PLACEHOLDER_EQUIPMENT, PLACEHOLDER_ROOMS } from "../my-resources/Data";
import CalendarFilters from "./CalendarFilters";
import CalendarGrid from "./CalendarGrid";
import BookingsList from "./BookingsList";
import BookingFormView from "./date-pick/BookingFormView";

// Equipment names for one booking. New bookings keep a list of names;
// the older sample bookings only have a single name.
const equipmentNamesOf = (event) =>
  event.extendedProps.equipmentNames ?? [event.extendedProps.equipment];

export default function LabCalendar({
  events: initialEvents = PLACEHOLDER_EVENTS,
  currentUserId = PLACEHOLDER_USER_ID,
  currentUserName = "Doe",
  onCreateBooking = (booking) => console.log("Created booking:", booking),
}) {
  const [events, setEvents] = useState(initialEvents);
  const [selectedDates, setSelectedDates] = useState([]); // filled when dates are clicked or dragged
  const [visibleMonth, setVisibleMonth] = useState(undefined); // keeps the month when you come back
  const [equipmentFilter, setEquipmentFilter] = useState("all");
  const [roomFilter, setRoomFilter] = useState("all");

  const equipmentOptions = useMemo(
    () => [...new Set(events.flatMap(equipmentNamesOf).filter(Boolean))],
    [events]
  );

  const roomOptions = useMemo(
    () => [...new Set(events.map((e) => e.extendedProps.room))],
    [events]
  );

  const visibleEvents = useMemo(
    () =>
      events.filter(
        (e) =>
          (equipmentFilter === "all" || equipmentNamesOf(e).includes(equipmentFilter)) &&
          (roomFilter === "all" || e.extendedProps.room === roomFilter)
      ),
    [events, equipmentFilter, roomFilter]
  );

  // Rooms that can be booked (not under maintenance)
  const bookableRooms = useMemo(
    () => PLACEHOLDER_ROOMS.filter((room) => room.status === "available"),
    []
  );

  // Receives one booking per selected date
  const handleAddBookings = (bookings) => {
    const createdAt = Date.now();

    const newEvents = bookings.map((booking, index) => {
      const equipmentSummary =
        booking.reservedEquipment.length > 0
          ? booking.reservedEquipment
              .map((eq) => `${eq.equipmentName} (×${eq.quantity})`)
              .join(", ")
          : "None";

      return {
        id: `r-${createdAt}-${index}`,
        start: booking.startDateTime,
        end: booking.endDateTime,
        extendedProps: {
          userId: currentUserId,
          ownerName: currentUserName,
          room: booking.roomName,
          equipment: equipmentSummary,
          equipmentNames: booking.reservedEquipment.map((eq) => eq.equipmentName),
          activity: booking.labActivity,
          purpose: booking.purpose,
        },
      };
    });

    setEvents((prev) => [...prev, ...newEvents]);
    bookings.forEach((booking) => onCreateBooking(booking));
    setSelectedDates([]);
  };

  // Dates were clicked or dragged: show the booking form instead of the calendar
  if (selectedDates.length > 0) {
    return (
      <BookingFormView
        dates={selectedDates}
        events={events}
        roomOptions={bookableRooms}
        equipmentOptions={PLACEHOLDER_EQUIPMENT}
        onBack={() => setSelectedDates([])}
        onSubmitBooking={handleAddBookings}
      />
    );
  }

  return (
    <div>
      <PageHeader />

      <CalendarFilters
        equipmentOptions={equipmentOptions}
        roomOptions={roomOptions}
        equipmentFilter={equipmentFilter}
        onEquipmentChange={setEquipmentFilter}
        roomFilter={roomFilter}
        onRoomChange={setRoomFilter}
      />

      <CalendarGrid
        events={visibleEvents}
        currentUserId={currentUserId}
        onOpenBooking={setSelectedDates}
        initialDate={visibleMonth}
        onMonthChange={setVisibleMonth}
      />

      <BookingsList events={events} />
    </div>
  );
}
