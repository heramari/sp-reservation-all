// LabCalendar.jsx
import { useMemo, useState } from "react";
import PageHeader from "../page-headers/LabCalendarHeader";
import CalendarFilters from "./CalendarFilters";
import CalendarGrid from "./CalendarGrid";
import BookingsList from "./BookingsList";
import BookingFormView from "./date-pick/BookingFormView";
import { equipmentNamesOf } from "./Utils";
import { useLabCalendarData } from "./hooks/useLabCalendarData";
import { useBookingPrefill } from "./hooks/useBookingPrefill";

export default function LabCalendar({
  user,
  currentUserId = user?.userId || user?.id || user?._id || "",
  onCreateBooking,
}) {
  const isAdmin = user?.role === "admin";
  const [visibleMonth, setVisibleMonth] = useState(undefined);
  const [equipmentFilter, setEquipmentFilter] = useState("all");
  const [roomFilter, setRoomFilter] = useState("all");

  const {
    events,
    rooms,
    equipment,
    classSchedules,
    loading,
    error,
    addBookings,
    deleteBooking,
  } = useLabCalendarData({ currentUserId, isAdmin, onCreateBooking });

  const {
    selectedDates,
    prefillEquipment,
    prefillRoomId,
    isBookingRoute,
    openBooking,
    closeBookingForm,
  } = useBookingPrefill();

  const equipmentOptions = useMemo(
    () => [...new Set(events.flatMap(equipmentNamesOf).filter(Boolean))],
    [events]
  );

  const roomOptions = useMemo(
    () => [...new Set(events.map((e) => e.extendedProps?.room).filter(Boolean))],
    [events]
  );

  const visibleEvents = useMemo(
    () =>
      events.filter(
        (e) =>
          (equipmentFilter === "all" ||
            equipmentNamesOf(e).includes(equipmentFilter)) &&
          (roomFilter === "all" || e.extendedProps?.room === roomFilter)
      ),
    [events, equipmentFilter, roomFilter]
  );

  const bookableRooms = useMemo(
    () => rooms.filter((room) => room.status === "available"),
    [rooms]
  );

  const handleAddBookings = async (bookingsPayload) => {
    await addBookings(bookingsPayload);
    closeBookingForm();
  };

  if (isBookingRoute && selectedDates.length > 0) {
    return (
      <BookingFormView
        role={user?.role}
        dates={selectedDates}
        events={events}
        roomOptions={bookableRooms}
        equipmentOptions={equipment}
        classSchedules={classSchedules}
        initialRoomId={prefillRoomId}
        initialEquipment={prefillEquipment}
        onBack={closeBookingForm}
        onSubmitBooking={handleAddBookings}
      />
    );
  }

  return (
    <div>
      <PageHeader />

      {error && (
        <p
          role="alert"
          className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
        >
          {error}
        </p>
      )}

      <CalendarFilters
        equipmentOptions={equipmentOptions}
        roomOptions={roomOptions}
        equipmentFilter={equipmentFilter}
        onEquipmentChange={setEquipmentFilter}
        roomFilter={roomFilter}
        onRoomChange={setRoomFilter}
      />

      {loading ? (
        <p className="my-7 text-center text-[13px] text-[#6b7280]">
          Loading calendar...
        </p>
      ) : (
        <>
          <CalendarGrid
            events={visibleEvents}
            currentUserId={currentUserId}
            isAdmin={isAdmin}
            onOpenBooking={openBooking}
            onDeleteBooking={deleteBooking}
            initialDate={visibleMonth}
            onMonthChange={setVisibleMonth}
          />

          <BookingsList events={events} />
        </>
      )}
    </div>
  );
}