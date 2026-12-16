// LabCalendar.jsx
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import PageHeader from "../page-headers/LabCalendarHeader";
import CalendarFilters from "./CalendarFilters";
import CalendarGrid from "./CalendarGrid";
import BookingsList from "./BookingsList";
import BookingFormView from "./date-pick/BookingFormView";
import api, { getErrorMessage } from "../../api/client";

const equipmentNamesOf = (event) =>
  event.extendedProps?.equipmentNames ?? [event.extendedProps?.equipment];

function hydrateEvent(ev) {
  return {
    ...ev,
    start: ev.start instanceof Date ? ev.start : new Date(ev.start),
    end: ev.end instanceof Date ? ev.end : new Date(ev.end),
  };
}

export default function LabCalendar({
  user,
  currentUserId = user?.userId || user?.id || user?._id || "",
  onCreateBooking,
}) {
  const location = useLocation();
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [classSchedules, setClassSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedDates, setSelectedDates] = useState(() => {
    const prefillDate = location.state?.prefillDate;
    return prefillDate ? [new Date(prefillDate)] : [];
  });
  const [prefillEquipment, setPrefillEquipment] = useState(
    () => location.state?.prefillEquipment || null
  );
  const [prefillRoomId, setPrefillRoomId] = useState(
    () => location.state?.prefillRoomId || ""
  );
  const [visibleMonth, setVisibleMonth] = useState(undefined);
  const [equipmentFilter, setEquipmentFilter] = useState("all");
  const [roomFilter, setRoomFilter] = useState("all");

  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (location.state) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const [bookingsRes, roomsRes, equipmentRes, schedulesRes] =
          await Promise.all([
            api.get("/bookings"),
            api.get("/rooms"),
            api.get("/equipment"),
            api.get("/class-schedules"),
          ]);
        if (!ignore) {
          const bookingList = Array.isArray(bookingsRes.data)
            ? bookingsRes.data.map(hydrateEvent)
            : [];
          setEvents(bookingList);
          setRooms(Array.isArray(roomsRes.data) ? roomsRes.data : []);
          setEquipment(Array.isArray(equipmentRes.data) ? equipmentRes.data : []);
          setClassSchedules(
            Array.isArray(schedulesRes.data) ? schedulesRes.data : []
          );
        }
      } catch (err) {
        if (!ignore) {
          setError(getErrorMessage(err, "Failed to load calendar data."));
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => {
      ignore = true;
    };
  }, []);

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

  const handleCloseBookingForm = () => {
    setSelectedDates([]);
    setPrefillEquipment(null);
    setPrefillRoomId("");
  };

  const handleAddBookings = async (bookingsPayload) => {
    setError("");
    try {
      const { data: created } = await api.post("/bookings", {
        bookings: bookingsPayload,
      });
      const hydrated = (Array.isArray(created) ? created : []).map(hydrateEvent);
      setEvents((prev) => [...prev, ...hydrated]);
      bookingsPayload.forEach((b) => onCreateBooking?.(b));
      handleCloseBookingForm();
    } catch (err) {
      const msg = getErrorMessage(err, "Failed to create booking.");
      throw new Error(msg);
    }
  };

  const handleDeleteBooking = async (bookingToDelete) => {
    const isOwner = bookingToDelete?.extendedProps?.userId === currentUserId;
    if (!isAdmin && !isOwner) return;

    setError("");
    const previous = events;
    setEvents((prev) => prev.filter((ev) => ev.id !== bookingToDelete.id));

    try {
      await api.delete(`/bookings/${bookingToDelete.id}`);
    } catch (err) {
      setEvents(previous);
      setError(getErrorMessage(err, "Failed to delete booking."));
    }
  };

  if (selectedDates.length > 0) {
    return (
      <BookingFormView
        dates={selectedDates}
        events={events}
        roomOptions={bookableRooms}
        equipmentOptions={equipment}
        classSchedules={classSchedules}
        initialRoomId={prefillRoomId}
        initialEquipment={prefillEquipment}
        onBack={handleCloseBookingForm}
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
            onOpenBooking={setSelectedDates}
            onDeleteBooking={handleDeleteBooking}
            initialDate={visibleMonth}
            onMonthChange={setVisibleMonth}
          />

          <BookingsList events={events} />
        </>
      )}
    </div>
  );
}