// BookingFormView.jsx
import { useEffect, useMemo, useState } from "react";
import { CARD, FOCUS_RING } from "../Styles";
import { PLACEHOLDER_ACTIVITIES } from "./Data";
import TimeSlotPicker from "./TimeSlotPicker";
import {
  ActivityAndRoomFields,
  EquipmentFields,
  PurposeField,
} from "./BookingDetailsFields";
import BookingSummary from "./BookingSummary";
import { toMinutes } from "../../my-resources/view-details/class-schedule-card/ScheduleUtils";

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
  classSchedules = [],
  initialRoomId = "",
  initialEquipment = null,
  onBack,
  onSubmitBooking,
}) {
  const [activity, setActivity] = useState(activityOptions[0] || "");
  const [roomId, setRoomId] = useState(
    initialRoomId || roomOptions[0]?.roomId || ""
  );
  const [selectedEquipment, setSelectedEquipment] = useState(() =>
    initialEquipment && initialEquipment.status === "available"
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
  const [startHour, setStartHour] = useState(null);
  const [endHour, setEndHour] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!roomId && roomOptions.length > 0) {
      setRoomId(initialRoomId || roomOptions[0].roomId);
    }
  }, [roomId, roomOptions, initialRoomId]);

  const selectedRoom = roomOptions.find((room) => room.roomId === roomId);
  const primaryDate = dates[0];

  const blockedSlotEvents = useMemo(() => {
    if (!primaryDate) return [];

    // 1. Recurring weekly class schedules saved for the selected room
    const classBlocks = [];
    for (let hour = 7; hour < 19; hour++) {
      const slotStartMin = hour * 60;
      const slotEndMin = (hour + 1) * 60;
      const matchedClasses = new Set();

      for (const date of dates) {
        const dayId = date.getDay(); // 1 = Mon ... 6 = Sat, 0 = Sun
        for (const cls of classSchedules) {
          if (cls.roomId !== roomId) continue;
          if (!(cls.daysOfWeek || []).includes(dayId)) continue;

          const clsStart = toMinutes(cls.startTime);
          const clsEnd = toMinutes(cls.endTime);
          if (clsStart === null || clsEnd === null) continue;

          if (slotStartMin < clsEnd && slotEndMin > clsStart) {
            matchedClasses.add(cls.className);
          }
        }
      }

      if (matchedClasses.size > 0) {
        classBlocks.push({
          id: `class-block-${hour}`,
          start: atHour(primaryDate, hour),
          end: atHour(primaryDate, hour + 1),
          title: `Class · ${[...matchedClasses].join(", ")}`,
          extendedProps: {},
        });
      }
    }

    // 2. Equipment stock conflicts across all rooms
    if (selectedEquipment.length === 0) {
      return classBlocks;
    }

    const equipmentBlocks = [];

    for (let hour = 7; hour < 19; hour++) {
      const unavailableNames = new Set();

      for (const date of dates) {
        const slotStart = atHour(date, hour).getTime();
        const slotEnd = atHour(date, hour + 1).getTime();

        for (const sel of selectedEquipment) {
          const catalogItem = equipmentOptions.find(
            (eq) => eq.equipmentId === sel.equipmentId
          );
          const totalStock = Number(
            catalogItem?.totalQuantity ?? sel.totalQuantity ?? 0
          );

          let bookedQty = 0;
          for (const ev of events) {
            const evStart = new Date(ev.start).getTime();
            const evEnd = new Date(ev.end).getTime();
            if (evStart < slotEnd && evEnd > slotStart) {
              const match = (ev.extendedProps?.reservedEquipment || []).find(
                (r) =>
                  r.equipmentId === sel.equipmentId ||
                  r.equipmentName === sel.equipmentName
              );
              if (match) {
                bookedQty += Number(match.quantity || 0);
              }
            }
          }

          const remaining = Math.max(0, totalStock - bookedQty);
          if (sel.quantity > remaining) {
            unavailableNames.add(sel.equipmentName);
          }
        }
      }

      if (unavailableNames.size > 0) {
        equipmentBlocks.push({
          id: `eq-block-${hour}`,
          start: atHour(primaryDate, hour),
          end: atHour(primaryDate, hour + 1),
          title: `Unavailable · ${[...unavailableNames].join(", ")}`,
          extendedProps: {},
        });
      }
    }

    return [...classBlocks, ...equipmentBlocks];
  }, [
    events,
    dates,
    primaryDate,
    roomId,
    classSchedules,
    selectedEquipment,
    equipmentOptions,
  ]);

  useEffect(() => {
    if (startHour === null || endHour === null) return;

    const hasConflict = blockedSlotEvents.some((ev) => {
      const evStartHour = new Date(ev.start).getHours();
      const evEndHour = new Date(ev.end).getHours() || 24;
      return evStartHour < endHour && evEndHour > startHour;
    });

    if (hasConflict) {
      setStartHour(null);
      setEndHour(null);
      setError(
        "Your previously selected time overlapped with a blocked class or equipment reservation. Please pick an available time slot."
      );
    }
  }, [blockedSlotEvents, startHour, endHour]);

  const handleRoomChange = (newRoomId) => {
    setRoomId(newRoomId);
    setStartHour(null);
    setEndHour(null);
    setError("");
  };

  const handleAddEquipment = (equipment) => {
    setError("");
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
    setError("");
    setSelectedEquipment((previous) =>
      previous.map((item) =>
        item.equipmentId === equipmentId ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveEquipment = (equipmentId) => {
    setError("");
    setSelectedEquipment((previous) =>
      previous.filter((item) => item.equipmentId !== equipmentId)
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    if (startHour === null || endHour === null) {
      setError("Please select a time range before confirming.");
      return;
    }

    if (!roomId) {
      setError("Please select a room.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      await onSubmitBooking(
        dates.map((date) => ({
          roomId,
          roomName: selectedRoom?.roomName || "",
          labActivity: activity,
          startDateTime: atHour(date, startHour).toISOString(),
          endDateTime: atHour(date, endHour).toISOString(),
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
                Choose your room, equipment, and an available time slot.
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
                startHour={startHour}
                endHour={endHour}
                bookedEvents={blockedSlotEvents}
                onChangeRange={(start, end) => {
                  setError("");
                  setStartHour(start);
                  setEndHour(end);
                }}
              />
            </div>

            <PurposeField purpose={purpose} onPurposeChange={setPurpose} />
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
            submitting={submitting}
            onCancel={onBack}
          />
        </div>
      </form>
    </div>
  );
}