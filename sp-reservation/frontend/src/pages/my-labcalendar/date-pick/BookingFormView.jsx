//BookingFormView.jsx

import { useMemo, useState } from "react";
import { CARD, FOCUS_RING } from "../Styles";
import { PLACEHOLDER_ACTIVITIES } from "./Data";
import TimeSlotPicker from "./TimeSlotPicker";
import {
  ActivityAndRoomFields,
  EquipmentAndPurposeFields,
} from "./BookingDetailsFields";
import BookingSummary from "./BookingSummary";

const atHour = (date, hour) => {
  const result = new Date(date);
  result.setHours(hour, 0, 0, 0);
  return result;
};

export default function BookingFormView({
  dates,
  events = [],
  activityOptions = PLACEHOLDER_ACTIVITIES,
  roomOptions = [],
  equipmentOptions = [],
  onBack,
  onSubmitBooking,
}) {
  const [activity, setActivity] = useState(activityOptions[0] || "");
  const [roomId, setRoomId] = useState(roomOptions[0]?.roomId || "");
  const [selectedEquipment, setSelectedEquipment] = useState([]);
  const [purpose, setPurpose] = useState("");
  const [startHour, setStartHour] = useState(null);
  const [endHour, setEndHour] = useState(null);
  const [error, setError] = useState("");

  const selectedRoom = roomOptions.find((room) => room.roomId === roomId);

  // Bookings for this room on any of the selected days
  const dayRoomBookings = useMemo(() => {
    const selectedDays = new Set(dates.map((date) => date.toDateString()));

    return events.filter(
      (event) =>
        selectedDays.has(event.start.toDateString()) &&
        (!selectedRoom || event.extendedProps.room === selectedRoom.roomName)
    );
  }, [events, dates, selectedRoom]);

  const handleRoomChange = (newRoomId) => {
    setRoomId(newRoomId);
    setStartHour(null);
    setEndHour(null);
    setError("");
  };

  const handleAddEquipment = (equipment) => {
    setSelectedEquipment((previous) => [
      ...previous,
      {
        equipmentId: equipment.equipmentId,
        equipmentName: equipment.equipmentName,
        totalQuantity: equipment.totalQuantity,
        quantity: 1,
      },
    ]);
  };

  const handleUpdateQuantity = (equipmentId, quantity) => {
    setSelectedEquipment((previous) =>
      previous.map((item) =>
        item.equipmentId === equipmentId ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveEquipment = (equipmentId) => {
    setSelectedEquipment((previous) =>
      previous.filter((item) => item.equipmentId !== equipmentId)
    );
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (startHour === null || endHour === null) {
      setError("Please select a time range before confirming.");
      return;
    }

    if (!roomId) {
      setError("Please select a room.");
      return;
    }

    setError("");

    // One booking per selected date, all with the same details
    onSubmitBooking(
      dates.map((date) => ({
        roomId,
        roomName: selectedRoom?.roomName || "",
        labActivity: activity,
        startDateTime: atHour(date, startHour),
        endDateTime: atHour(date, endHour),
        purpose: purpose.trim(),
        reservedEquipment: selectedEquipment.map(
          ({ equipmentId, equipmentName, quantity }) => ({
            equipmentId,
            equipmentName,
            quantity,
          })
        ),
      }))
    );
  };

  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className={
          "mb-4 inline-flex min-h-11 cursor-pointer items-center gap-2 " +
          "border-0 bg-transparent p-0 text-sm font-semibold text-sky-700 " +
          "hover:underline " +
          FOCUS_RING
        }
      >
        <span aria-hidden="true">←</span>
        Back to Lab Calendar
      </button>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section
            aria-labelledby="booking-details-heading"
            className={`${CARD} min-w-0 p-6 max-sm:p-5`}
          >
            <div className="mb-6 border-b border-slate-100 pb-5">
              <p className="m-0 text-xs font-semibold uppercase tracking-wider text-sky-700">
                New reservation
              </p>

              <h2
                id="booking-details-heading"
                className="mb-1 mt-2 text-2xl font-bold text-slate-900"
              >
                Booking details
              </h2>

              <p className="m-0 text-sm text-slate-600">
                Choose your room, time, and any equipment you need.
              </p>
            </div>

            <ActivityAndRoomFields
              activity={activity}
              onActivityChange={setActivity}
              activityOptions={activityOptions}
              roomId={roomId}
              onRoomChange={handleRoomChange}
              roomOptions={roomOptions}
            />

            <div className="mb-6">
              <TimeSlotPicker
                startHour={startHour}
                endHour={endHour}
                bookedEvents={dayRoomBookings}
                onChangeRange={(start, end) => {
                  setError("");
                  setStartHour(start);
                  setEndHour(end);
                }}
              />
            </div>

            <EquipmentAndPurposeFields
              selectedEquipment={selectedEquipment}
              onAddEquipment={handleAddEquipment}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveEquipment={handleRemoveEquipment}
              equipmentOptions={equipmentOptions}
              purpose={purpose}
              onPurposeChange={setPurpose}
            />
          </section>

          <BookingSummary
            dates={dates}
            activity={activity}
            roomName={selectedRoom?.roomName}
            startHour={startHour}
            endHour={endHour}
            selectedEquipment={selectedEquipment}
            purpose={purpose}
            error={error}
            onCancel={onBack}
          />
        </div>
      </form>
    </div>
  );
}
