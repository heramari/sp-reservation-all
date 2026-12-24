// for equipment ----
import api, { getErrorMessage } from "../../api/client";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const EQUIPMENT_FORM_FIELDS = [
  {
    name: "equipmentName",
    label: "Equipment Name",
    type: "text",
    placeholder: "e.g., Microscope",
    required: true,
  },
  {
    name: "description",
    label: "Description",
    type: "textarea",
    placeholder: "Description",
    required: false,
  },
  {
    name: "location",
    label: "Location",
    type: "text",
    placeholder: "e.g., Room 134a, Cabinet B",
    required: true,
  },
  {
    name: "totalQuantity",
    label: "Total Quantity",
    type: "number",
    placeholder: "e.g., 2",
    min: 1,
    required: true,
  },
];

export function resolveImageUrl(imageUrl) {
  if (!imageUrl) return null;
  if (imageUrl.startsWith("http") || imageUrl.startsWith("data:")) return imageUrl;
  return `${API_URL}${imageUrl}`;
}

export function hydrateBooking(b) {
  return {
    ...b,
    start: b.start instanceof Date ? b.start : new Date(b.start),
    end: b.end instanceof Date ? b.end : new Date(b.end),
  };
}

export async function uploadImageFile(file) {
  const form = new FormData();
  form.append("file", file);

  try {
    const { data } = await api.post("/images", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data.imageUrl;
  } catch (err) {
    throw new Error(getErrorMessage(err, "Failed to upload image."));
  }
}

export function getEquipmentBookings(liveBookings, selectedEquipment) {
  if (!selectedEquipment) return [];

  return liveBookings.reduce((acc, b) => {
    const reservedList = b.extendedProps?.reservedEquipment || [];
    const match = reservedList.find(
      (r) =>
        r.equipmentId === selectedEquipment.equipmentId ||
        r.equipmentName?.toLowerCase() ===
          selectedEquipment.equipmentName.toLowerCase()
    );

    if (match) {
      const qtyLabel = `Reserved (×${match.quantity})`;
      acc.push({
        ...b,
        extendedProps: {
          ...b.extendedProps,
          ownerName: b.extendedProps?.ownerName
            ? `${b.extendedProps.ownerName} · ×${match.quantity}`
            : qtyLabel,
        },
      });
    } else if (
      reservedList.length === 0 &&
      b.extendedProps?.equipment
        ?.toLowerCase()
        .includes(selectedEquipment.equipmentName.toLowerCase())
    ) {
      acc.push(b);
    }

    return acc;
  }, []);
}

export function getEquipmentStats(equipment) {
  return [
    {
      key: "location",
      label: "Location",
      value: equipment.location,
      type: "text",
    },
    {
      key: "totalQuantity",
      label: "Total Quantity",
      value: equipment.totalQuantity,
      type: "number",
      min: 1,
      max: 10000,
    },
  ];
}

export function mapEquipmentCardProps(item) {
  return {
    id: item.equipmentId,
    name: item.equipmentName,
    description: item.description,
    imageUrl: resolveImageUrl(item.imageUrl),
    status: item.status,
    meta: [
      { icon: "pin", text: item.location },
      { icon: "box", text: `Qty: ${item.totalQuantity}` },
    ],
  };
}

// for rooms ----
export const ROOM_FORM_FIELDS = [
  {
    name: "roomName",
    label: "Room Name",
    type: "text",
    placeholder: "e.g., Room 134a",
    required: true,
  },
  {
    name: "location",
    label: "Location",
    type: "text",
    placeholder: "e.g., 2nd Floor, ICropS",
    required: true,
  },
  {
    name: "capacity",
    label: "Capacity",
    type: "number",
    placeholder: "e.g., 20",
    min: 1,
    required: true,
  },
];

export function getRoomBookings(liveBookings, selectedRoom) {
  if (!selectedRoom) return [];

  return liveBookings
    .filter(
      (b) =>
        b.extendedProps?.roomId === selectedRoom.roomId ||
        b.extendedProps?.room === selectedRoom.roomName
    )
    .map((b) => {
      const activity = b.extendedProps?.activity;
      const owner = b.extendedProps?.ownerName;
      const label =
        owner && activity
          ? `${owner} · ${activity}`
          : owner || activity || "Reserved";

      return {
        ...b,
        extendedProps: {
          ...b.extendedProps,
          ownerName: label,
        },
      };
    });
}

export function getRoomStats(room) {
  return [
    {
      key: "location",
      label: "Location",
      value: room.location,
      type: "text",
    },
    {
      key: "capacity",
      label: "Capacity",
      value: room.capacity,
      type: "number",
      min: 1,
      max: 1000,
    },
  ];
}

export function mapRoomCardProps(room) {
  return {
    id: room.roomId,
    name: room.roomName,
    imageUrl: resolveImageUrl(room.imageUrl),
    status: room.status,
    meta: [
      { icon: "pin", text: room.location },
      { icon: "users", text: `Capacity: ${room.capacity}` },
    ],
  };
}

// for add resource modal ----
export const STATUS_OPTIONS = [
  { value: "available", label: "Available" },
  { value: "maintenance", label: "Maintenance" },
  { value: "unavailable", label: "Unavailable" },
];

export function buildInitialResourceValues(fields = []) {
  const initial = { status: "available" };
  fields.forEach((f) => {
    initial[f.name] = f.defaultValue ?? "";
  });
  return initial;
}

export function validateResourceFields(fields, values) {
  for (const field of fields) {
    const val = String(values[field.name] ?? "").trim();
    if (field.required && !val) {
      return `${field.label} is required.`;
    }
    if (
      field.type === "number" &&
      val !== "" &&
      Number(val) < (field.min ?? 1)
    ) {
      return `${field.label} must be at least ${field.min ?? 1}.`;
    }
  }
  return "";
}

export function formatResourceValues(fields, values) {
  const formatted = { status: values.status };
  fields.forEach((field) => {
    const raw = values[field.name];
    formatted[field.name] =
      field.type === "number" ? Number(raw) : String(raw ?? "").trim();
  });
  return formatted;
}
