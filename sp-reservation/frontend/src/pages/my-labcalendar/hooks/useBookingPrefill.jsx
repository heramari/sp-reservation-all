// useBookingPrefill.js
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  STORAGE_KEYS,
  readStoredDates,
  readStoredJson,
  saveBookingPrefill,
  clearBookingStorage,
} from "../Utils";

export function useBookingPrefill() {
  const location = useLocation();
  const navigate = useNavigate();

  const [selectedDates, setSelectedDates] = useState(() => {
    const prefillDate = location.state?.prefillDate;
    return prefillDate ? [new Date(prefillDate)] : readStoredDates();
  });
  const [prefillEquipment, setPrefillEquipment] = useState(
    () =>
      location.state?.prefillEquipment || readStoredJson(STORAGE_KEYS.equipment)
  );
  const [prefillRoomId, setPrefillRoomId] = useState(
    () =>
      location.state?.prefillRoomId ||
      sessionStorage.getItem(STORAGE_KEYS.roomId) ||
      ""
  );

  const isBookingRoute = location.pathname.endsWith("/booking-details");

  useEffect(() => {
    if (location.state?.prefillDate) {
      saveBookingPrefill({
        dates: [new Date(location.state.prefillDate)],
        equipment: location.state.prefillEquipment,
        roomId: location.state.prefillRoomId,
      });
      navigate("/calendar/booking-details", { replace: true, state: null });
    } else if (location.state) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    if (isBookingRoute && selectedDates.length === 0) {
      navigate("/calendar", { replace: true });
    }
  }, [isBookingRoute, selectedDates.length, navigate]);

  const openBooking = (dates) => {
    setSelectedDates(dates);
    setPrefillEquipment(null);
    setPrefillRoomId("");
    saveBookingPrefill({ dates });
    navigate("/calendar/booking-details");
  };

  const closeBookingForm = () => {
    setSelectedDates([]);
    setPrefillEquipment(null);
    setPrefillRoomId("");
    clearBookingStorage();
    navigate("/calendar", { replace: true });
  };

  return {
    selectedDates,
    prefillEquipment,
    prefillRoomId,
    isBookingRoute,
    openBooking,
    closeBookingForm,
  };
}