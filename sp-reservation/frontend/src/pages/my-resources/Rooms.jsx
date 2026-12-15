// Rooms.jsx
import { useEffect, useMemo, useState } from "react";
import RoomsHeader from "../page-headers/RoomsHeader";
import ResourceCatalog from "./ResourceCatalog";
import AddResourceModal from "./AddResourceModal";
import ResourceDetailsView from "./view-details/ResourceDetailsView";
import ClassScheduleCard from "./view-details/class-schedule-card/ClassScheduleCard";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const ROOM_FORM_FIELDS = [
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

function resolveImageUrl(imageUrl) {
  if (!imageUrl) return null;
  if (imageUrl.startsWith("http") || imageUrl.startsWith("data:")) return imageUrl;
  return `${API_URL}${imageUrl}`;
}

async function uploadImageFile(file) {
  const form = new FormData();
  form.append("file", file);

  const res = await fetch(`${API_URL}/images`, {
    method: "POST",
    credentials: "include",
    body: form,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.detail || "Failed to upload image.");
  }
  return data.imageUrl;
}

export default function Rooms({
  role = "user",
  bookings = [],
  onAddRoom,
  onBookRoom = (room, date) => console.log("Book room:", room.roomName, date),
  onSaveClassSchedule,
  onUploadScheduleFile,
}) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [removingImage, setRemovingImage] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const res = await fetch(`${API_URL}/rooms`, {
          credentials: "include",
        });
        if (!res.ok) throw new Error("Failed to load rooms.");
        const data = await res.json();
        if (!ignore) setRooms(data);
      } catch (err) {
        if (!ignore) setError(err.message || "Could not load rooms.");
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => {
      ignore = true;
    };
  }, []);

  const selectedRoom = rooms.find((r) => r.roomId === selectedRoomId);

  const roomBookings = useMemo(
    () =>
      selectedRoom
        ? bookings.filter((b) => b.extendedProps?.room === selectedRoom.roomName)
        : [],
    [bookings, selectedRoom]
  );

  const handleCreateRoom = async (formData) => {
    setError("");
    try {
      const uploadedImageUrl = formData.imageFile
        ? await uploadImageFile(formData.imageFile)
        : null;

      const res = await fetch(`${API_URL}/rooms`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomName: formData.roomName,
          location: formData.location,
          capacity: Number(formData.capacity),
          status: formData.status || "available",
          imageUrl: uploadedImageUrl,
        }),
      });

      const savedRoom = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(savedRoom?.detail || "Failed to create room.");
      }

      setRooms((prev) => [...prev, savedRoom]);
      onAddRoom?.(savedRoom, formData.imageFile);
    } catch (err) {
      setError(err.message || "Failed to save room.");
    }
  };

  const handleUpdateRoom = async (patch) => {
    if (!selectedRoom) return;
    setError("");
    try {
      const res = await fetch(`${API_URL}/rooms/${selectedRoom.roomId}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });

      const updated = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(updated?.detail || "Failed to update room.");
      }

      setRooms((prev) =>
        prev.map((r) => (r.roomId === updated.roomId ? updated : r))
      );
    } catch (err) {
      setError(err.message || "Could not update room.");
      throw err;
    }
  };

  const handleStatusChange = (newStatus) =>
    handleUpdateRoom({ status: newStatus });

  const handleRemoveImage = async () => {
    if (!selectedRoom?.imageUrl || removingImage) return;
    setError("");
    setRemovingImage(true);
    try {
      const res = await fetch(`${API_URL}/rooms/${selectedRoom.roomId}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: null }),
      });

      const updated = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(updated?.detail || "Failed to remove room image.");
      }

      setRooms((prev) =>
        prev.map((r) => (r.roomId === updated.roomId ? updated : r))
      );
    } catch (err) {
      setError(err.message || "Could not remove image.");
    } finally {
      setRemovingImage(false);
    }
  };

  const handleUploadImage = async (file) => {
    if (!selectedRoom || uploadingImage) return;
    setError("");
    setUploadingImage(true);
    try {
      const uploadedImageUrl = await uploadImageFile(file);

      const res = await fetch(`${API_URL}/rooms/${selectedRoom.roomId}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: uploadedImageUrl }),
      });

      const updated = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(updated?.detail || "Failed to save room image.");
      }

      setRooms((prev) =>
        prev.map((r) => (r.roomId === updated.roomId ? updated : r))
      );
    } catch (err) {
      setError(err.message || "Could not upload image.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDeleteRoom = async () => {
    if (!selectedRoom) return;
    setError("");
    try {
      const res = await fetch(`${API_URL}/rooms/${selectedRoom.roomId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.detail || "Failed to delete room.");
      }

      setRooms((prev) => prev.filter((r) => r.roomId !== selectedRoom.roomId));
      setSelectedRoomId(null);
    } catch (err) {
      setError(err.message || "Could not delete room.");
    }
  };

  if (selectedRoom) {
    return (
      <>
        {error && (
          <p
            role="alert"
            className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
          >
            {error}
          </p>
        )}

        <ResourceDetailsView
          backLabel="Back to Rooms"
          onBack={() => setSelectedRoomId(null)}
          role={role}
          name={selectedRoom.roomName}
          imageUrl={resolveImageUrl(selectedRoom.imageUrl)}
          status={selectedRoom.status}
          stats={[
            {
              key: "location",
              label: "Location",
              value: selectedRoom.location,
              type: "text",
            },
            {
              key: "capacity",
              label: "Capacity",
              value: selectedRoom.capacity,
              type: "number",
              min: 1,
              max: 1000,
            },
          ]}
          emptyImageLabel="No room image uploaded"
          onSaveDetails={({ name: roomName, ...rest }) =>
            handleUpdateRoom({
              ...(roomName !== undefined ? { roomName } : {}),
              ...rest,
            })
          }
          onStatusChange={handleStatusChange}
          onRemoveImage={handleRemoveImage}
          removingImage={removingImage}
          onUploadImage={handleUploadImage}
          uploadingImage={uploadingImage}
          availabilityTitle="Room Availability Calendar"
          resourceNoun="room"
          bookings={roomBookings}
          onBookNow={(date) => onBookRoom(selectedRoom, date)}
          extraAdminSection={
            <ClassScheduleCard
              room={selectedRoom}
              onSaveClassSchedule={onSaveClassSchedule}
              onUploadScheduleFile={onUploadScheduleFile}
            />
          }
          deleteTitle="Remove Room"
          deleteDescription="Deleting this room will permanently remove its records and all bookings associated with this room will be canceled."
          onDelete={handleDeleteRoom}
        />
      </>
    );
  }

  return (
    <>
      {error && (
        <p
          role="alert"
          className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
        >
          {error}
        </p>
      )}

      <ResourceCatalog
        header={<RoomsHeader />}
        items={rooms}
        role={role}
        searchPlaceholder="Search rooms"
        emptyMessage={
          loading
            ? "Loading rooms..."
            : "No rooms found. Add a room to get started."
        }
        getSearchText={(room) => [room.roomName, room.location].join(" ")}
        mapCardProps={(room) => ({
          id: room.roomId,
          name: room.roomName,
          imageUrl: resolveImageUrl(room.imageUrl),
          status: room.status,
          meta: [
            { icon: "pin", text: room.location },
            { icon: "users", text: `Capacity: ${room.capacity}` },
          ],
        })}
        onViewDetails={(room) => setSelectedRoomId(room.roomId)}
        onAdd={() => setIsAddOpen(true)}
      />

      {role === "admin" && (
        <AddResourceModal
          isOpen={isAddOpen}
          title="Add New Room"
          subtitle="Create a new laboratory room available for scheduling."
          submitLabel="Add Room"
          fields={ROOM_FORM_FIELDS}
          onClose={() => setIsAddOpen(false)}
          onSubmit={handleCreateRoom}
        />
      )}
    </>
  );
}