// BookingFormView.jsx
import { useEffect, useMemo, useState } from "react";
import { CARD, FOCUS_RING } from "../Styles";
import TimeSlotPicker from "./TimeSlotPicker";
import ActivityAndRoomFields from "./ActivityAndRoomFields";
import EquipmentFields from "./EquipmentFields";
import PurposeField from "./PurposeField";
import BookingSummary from "./BookingSummary";
import { LAB_ACTIVITIES } from "./Utils";
import {
  atMinutes,
  buildBlockedSlotEvents,
  hasSlotConflict,
} from "./SlotBlocking";

export default function BookingFormView({
  role = "user",
  dates,
  events = [],
  activityOptions = LAB_ACTIVITIES,
  roomOptions = [],
  equipmentOptions = [],
  classSchedules = [],
  initialRoomId = "",
  initialEquipment = null,
  onBack,
  onSubmitBooking,
}) {
  const resolvedActivities =
    Array.isArray(activityOptions) && activityOptions.length > 0
      ? activityOptions
      : LAB_ACTIVITIES;

  const [activity, setActivity] = useState(resolvedActivities[0] || "");
  const [roomId, setRoomId] = useState(initialRoomId || roomOptions[0]?.roomId || "");
  const [selectedEquipment, setSelectedEquipment] = useState(() =>
    initialEquipment?.status === "available"
      ? [
          {
            equipmentId: initialEquipment.equipmentId,
            equipmentName: initialEquipment.equipmentName,
            totalQuantity: initialEquipment.totalQuantity,
            quantity: 1,
          },
        ]
      : []
  );
  const [purpose, setPurpose] = useState("");
  const [startMinutes, setStartMinutes] = useState(null);
  const [endMinutes, setEndMinutes] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!roomId && roomOptions.length > 0) {
      setRoomId(initialRoomId || roomOptions[0].roomId);
    }
  }, [roomId, roomOptions, initialRoomId]);

  const selectedRoom = roomOptions.find((room) => room.roomId === roomId);
  const primaryDate = dates[0];
  const canBypassClassSchedules = role === "faculty" || role === "admin";

  const blockedSlotEvents = useMemo(
    () =>
      buildBlockedSlotEvents({
        dates,
        primaryDate,
        roomId,
        events,
        classSchedules,
        selectedEquipment,
        equipmentOptions,
        canBypassClassSchedules,
      }),
    [
      events,
      dates,
      primaryDate,
      roomId,
      classSchedules,
      selectedEquipment,
      equipmentOptions,
      canBypassClassSchedules,
    ]
  );

  useEffect(() => {
    if (startMinutes === null || endMinutes === null) return;
    if (hasSlotConflict(blockedSlotEvents, startMinutes, endMinutes)) {
      setStartMinutes(null);
      setEndMinutes(null);
      setError(
        "Your previously selected time overlapped with a blocked class or equipment reservation. Please pick an available time slot."
      );
    }
  }, [blockedSlotEvents, startMinutes, endMinutes]);

  const handleRoomChange = (newRoomId) => {
    setRoomId(newRoomId);
    setStartMinutes(null);
    setEndMinutes(null);
    setError("");
  };

  const handleAddEquipment = (equipment) => {
    setError("");
    setSelectedEquipment((prev) => [
      ...prev,
      {
        equipmentId: equipment.equipmentId,
        equipmentName: equipment.equipmentName,
        totalQuantity: equipment.totalQuantity,
        quantity: 1,
      },
    ]);
  };

  const handleUpdateQuantity = (equipmentId, quantity) => {
    setError("");
    setSelectedEquipment((prev) =>
      prev.map((item) => (item.equipmentId === equipmentId ? { ...item, quantity } : item))
    );
  };

  const handleRemoveEquipment = (equipmentId) => {
    setError("");
    setSelectedEquipment((prev) => prev.filter((item) => item.equipmentId !== equipmentId));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const trimmedActivity = activity.trim();
    if (!trimmedActivity || trimmedActivity === "Other") {
      return setError("Please specify your lab activity.");
    }
    if (startMinutes === null || endMinutes === null) {
      return setError("Please select a time range before confirming.");
    }
    if (!roomId) {
      return setError("Please select a room.");
    }

    setError("");
    setSubmitting(true);
    try {
      await onSubmitBooking(
        dates.map((date) => ({
          roomId,
          roomName: selectedRoom?.roomName || "",
          labActivity: trimmedActivity,
          startDateTime: atMinutes(date, startMinutes).toISOString(),
          endDateTime: atMinutes(date, endMinutes).toISOString(),
          purpose: purpose.trim(),
          reservedEquipment: selectedEquipment.map(({ equipmentId, equipmentName, quantity }) => ({
            equipmentId,
            equipmentName,
            quantity,
          })),
        }))
      );
    } catch (err) {
      setError(err?.message || "Failed to confirm booking.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className={
          "mb-4 inline-flex min-h-11 cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-sm font-semibold text-sky-700 hover:underline " +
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
              <h2 id="booking-details-heading" className="mb-1 mt-2 text-2xl font-bold text-slate-900">
                Booking details
              </h2>
              <p className="m-0 text-sm text-slate-600">
                Choose your room, equipment, and an available time slot.
              </p>
            </div>

            <ActivityAndRoomFields
              activity={activity}
              onActivityChange={(val) => {
                setError("");
                setActivity(val);
              }}
              activityOptions={resolvedActivities}
              roomId={roomId}
              onRoomChange={handleRoomChange}
              roomOptions={roomOptions}
            />

            <EquipmentFields
              selectedEquipment={selectedEquipment}
              onAddEquipment={handleAddEquipment}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveEquipment={handleRemoveEquipment}
              equipmentOptions={equipmentOptions}
            />

            <div className="mb-6">
              <TimeSlotPicker
                selectedDate={primaryDate}
                startMinutes={startMinutes}
                endMinutes={endMinutes}
                bookedEvents={blockedSlotEvents}
                onChangeRange={(startMin, endMin) => {
                  setError("");
                  setStartMinutes(startMin);
                  setEndMinutes(endMin);
                }}
              />
            </div>

            <PurposeField purpose={purpose} onPurposeChange={setPurpose} />
          </section>

          <BookingSummary
            dates={dates}
            activity={activity}
            roomName={selectedRoom?.roomName}
            startMinutes={startMinutes}
            endMinutes={endMinutes}
            selectedEquipment={selectedEquipment}
            purpose={purpose}
            error={error}
            submitting={submitting}
            onCancel={onBack}
          />
        </div>
      </form>
    </div>
  );
}