//Utils.py

export function formatLongDate(date) {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateRange(startDate, endDate) {
  if (!endDate || startDate.toDateString() === endDate.toDateString()) {
    return formatLongDate(startDate);
  }

  const startStr = startDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  const endStr = endDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const dayCount =
    Math.round((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;

  return `${startStr} – ${endStr} (${dayCount} days)`;
}

export function formatHour(hour) {
  const period = hour >= 12 ? "PM" : "AM";
  const formattedHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${formattedHour}:00 ${period}`;
}

//-------
export const LAB_ACTIVITIES = [
  "DNA Extraction",
  "RNA Extraction",
  "PCR",
  "qPCR",
  "Gel Electrophoresis",
  "Sample Preparation",
  "Data Collection",
  "Protein Analysis",
  "Bioinformatics Analysis",
  "Class",
];

export const OTHER_ACTIVITY_VALUE = "Other";

export function getAvailableEquipment(equipmentOptions = [], selectedEquipment = []) {
  return equipmentOptions.filter(
    (eq) =>
      eq.status === "available" &&
      !selectedEquipment.some((sel) => sel.equipmentId === eq.equipmentId)
  );
}

export function clampQuantity(value, max) {
  return Math.max(1, Math.min(max, Number(value) || 1));
}