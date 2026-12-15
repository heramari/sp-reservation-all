// LabCalendar.jsx
import { useMemo, useState } from "react";
import PageHeader from "../page-headers/LabCalendarHeader";
import { PLACEHOLDER_EVENTS, PLACEHOLDER_USER_ID } from "./Data";
import { PLACEHOLDER_EQUIPMENT, PLACEHOLDER_ROOMS } from "../my-resources/Data";
import CalendarFilters from "./CalendarFilters";
import CalendarGrid from "./CalendarGrid";
import BookingsList from "./BookingsList";
import BookingFormView from "./date-pick/BookingFormView";

const equipmentNamesOf = (event) =>
  event.extendedProps.equipmentNames ?? [event.extendedProps.equipment];

export default function LabCalendar({
  user,
  events: initialEvents = PLACEHOLDER_EVENTS,
  currentUserId = user?.id || user?._id || user?.email || PLACEHOLDER_USER_ID,
  currentUserName = user?.firstName
    ? `${user.firstName} ${user.lastName || ""}`.trim()
    : "Doe",
  onCreateBooking = (booking) => console.log("Created booking:", booking),
}) {
  const [events, setEvents] = useState(initialEvents);
  const [selectedDates, setSelectedDates] = useState([]);
  const [visibleMonth, setVisibleMonth] = useState(undefined);
  const [equipmentFilter, setEquipmentFilter] = useState("all");
  const [roomFilter, setRoomFilter] = useState("all");

  const isAdmin = user?.role === "admin";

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

  const bookableRooms = useMemo(
    () => PLACEHOLDER_ROOMS.filter((room) => room.status === "available"),
    []
  );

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

  // Admins can delete any booking; regular users can only delete their own
  const handleDeleteBooking = (bookingToDelete) => {
    const isOwner = bookingToDelete?.extendedProps?.userId === currentUserId;
    if (!isAdmin && !isOwner) return;

    setEvents((prev) => prev.filter((ev) => ev.id !== bookingToDelete.id));
  };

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
        isAdmin={isAdmin}
        onOpenBooking={setSelectedDates}
        onDeleteBooking={handleDeleteBooking}
        initialDate={visibleMonth}
        onMonthChange={setVisibleMonth}
      />

      <BookingsList events={events} />
    </div>
  );
}