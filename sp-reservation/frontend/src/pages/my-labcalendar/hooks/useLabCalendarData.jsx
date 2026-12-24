// useLabCalendarData.js
import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../../../api/client";
import { hydrateEvent } from "../Utils";

export function useLabCalendarData({ currentUserId, isAdmin, onCreateBooking }) {
  const [events, setEvents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [classSchedules, setClassSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
          setEvents(
            Array.isArray(bookingsRes.data)
              ? bookingsRes.data.map(hydrateEvent)
              : []
          );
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

  const addBookings = async (bookingsPayload) => {
    setError("");
    try {
      const { data: created } = await api.post("/bookings", {
        bookings: bookingsPayload,
      });
      const hydrated = (Array.isArray(created) ? created : []).map(hydrateEvent);
      setEvents((prev) => [...prev, ...hydrated]);
      bookingsPayload.forEach((b) => onCreateBooking?.(b));
    } catch (err) {
      throw new Error(getErrorMessage(err, "Failed to create booking."));
    }
  };

  const deleteBooking = async (bookingToDelete, reason = "", sendEmail = true) => {
    const isOwner = bookingToDelete?.extendedProps?.userId === currentUserId;
    if (!isAdmin && !isOwner) return;

    setError("");
    const previous = events;
    setEvents((prev) => prev.filter((ev) => ev.id !== bookingToDelete.id));

    try {
      const params = { sendEmail };
      if (reason.trim()) params.reason = reason.trim();
      await api.delete(`/bookings/${bookingToDelete.id}`, { params });
    } catch (err) {
      setEvents(previous);
      setError(getErrorMessage(err, "Failed to delete booking."));
    }
  };

  return {
    events,
    rooms,
    equipment,
    classSchedules,
    loading,
    error,
    addBookings,
    deleteBooking,
  };
}