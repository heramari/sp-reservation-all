// slotBlocking.jsx
import { toMinutes } from "../../my-resources/view-details/class-schedule-card/ScheduleUtils";

export const atMinutes = (date, totalMinutes) => {
  const result = new Date(date);
  result.setHours(Math.floor(totalMinutes / 60), totalMinutes % 60, 0, 0);
  return result;
};

export const toEndMinutesOfDay = (date) => {
  const mins = date.getHours() * 60 + date.getMinutes();
  return mins === 0 ? 24 * 60 : mins;
};

export function hasSlotConflict(blockedSlotEvents, startMinutes, endMinutes) {
  return blockedSlotEvents.some((ev) => {
    const evStart = new Date(ev.start);
    const evEnd = new Date(ev.end);
    const evStartMin = evStart.getHours() * 60 + evStart.getMinutes();
    const evEndMin = toEndMinutesOfDay(evEnd);
    return evStartMin < endMinutes && evEndMin > startMinutes;
  });
}

export function buildBlockedSlotEvents({
  dates,
  primaryDate,
  roomId,
  events,
  classSchedules,
  selectedEquipment,
  equipmentOptions,
  canBypassClassSchedules,
}) {
  if (!primaryDate) return [];

  const classBlocks = [];
  const equipmentBlocks = [];

  for (let slotStartMin = 7 * 60; slotStartMin < 19 * 60; slotStartMin += 30) {
    const slotEndMin = slotStartMin + 30;

    // 1. Recurring weekly class schedules (regular users only)
    if (!canBypassClassSchedules) {
      const matchedClasses = new Set();
      for (const date of dates) {
        const dayId = date.getDay(); // 1 = Mon ... 6 = Sat, 0 = Sun
        for (const cls of classSchedules) {
          if (cls.roomId !== roomId) continue;
          if (!(cls.daysOfWeek || []).includes(dayId)) continue;

          const clsStart = toMinutes(cls.startTime);
          const clsEnd = toMinutes(cls.endTime);
          if (
            clsStart !== null &&
            clsEnd !== null &&
            slotStartMin < clsEnd &&
            slotEndMin > clsStart
          ) {
            matchedClasses.add(cls.className);
          }
        }
      }

      if (matchedClasses.size > 0) {
        classBlocks.push({
          id: `class-block-${slotStartMin}`,
          start: atMinutes(primaryDate, slotStartMin),
          end: atMinutes(primaryDate, slotEndMin),
          title: `Class · ${[...matchedClasses].join(", ")}`,
          extendedProps: {},
        });
      }
    }

    // 2. Equipment stock conflicts across all rooms
    if (selectedEquipment.length === 0) continue;

    const unavailableNames = new Set();
    const bookedByNames = new Set();

    for (const date of dates) {
      const slotStart = atMinutes(date, slotStartMin).getTime();
      const slotEnd = atMinutes(date, slotEndMin).getTime();

      for (const sel of selectedEquipment) {
        const catalogItem = equipmentOptions.find(
          (eq) => eq.equipmentId === sel.equipmentId
        );
        const totalStock = Number(
          catalogItem?.totalQuantity ?? sel.totalQuantity ?? 0
        );

        let bookedQty = 0;
        const slotBookers = new Set();

        for (const ev of events) {
          const evStart = new Date(ev.start).getTime();
          const evEnd = new Date(ev.end).getTime();
          if (evStart < slotEnd && evEnd > slotStart) {
            const reservedList =
              ev.extendedProps?.reservedEquipment ?? ev.reservedEquipment ?? [];
            const match = reservedList.find(
              (r) =>
                (r.equipmentId &&
                  sel.equipmentId &&
                  String(r.equipmentId) === String(sel.equipmentId)) ||
                (r.equipmentName || "").trim().toLowerCase() ===
                  (sel.equipmentName || "").trim().toLowerCase()
            );
            if (match) {
              bookedQty += Number(match.quantity ?? 0);
              if (ev.extendedProps?.ownerName) {
                slotBookers.add(ev.extendedProps.ownerName);
              }
            }
          }
        }

        if (sel.quantity > Math.max(0, totalStock - bookedQty)) {
          unavailableNames.add(sel.equipmentName);
          slotBookers.forEach((name) => bookedByNames.add(name));
        }
      }
    }

    if (unavailableNames.size > 0) {
      const eqLabel = [...unavailableNames].join(", ");
      const bookerLabel =
        bookedByNames.size > 0
          ? ` (Booked by ${[...bookedByNames].join(", ")})`
          : "";

      equipmentBlocks.push({
        id: `eq-block-${slotStartMin}`,
        start: atMinutes(primaryDate, slotStartMin),
        end: atMinutes(primaryDate, slotEndMin),
        title: `Unavailable - ${eqLabel}${bookerLabel}`,
        extendedProps: {},
      });
    }
  }

  return [...classBlocks, ...equipmentBlocks];
}