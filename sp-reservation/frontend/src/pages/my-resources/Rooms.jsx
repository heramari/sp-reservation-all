// Rooms.jsx
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import RoomsHeader from "../page-headers/RoomsHeader";
import ResourceCatalog from "./ResourceCatalog";
import AddResourceModal from "./AddResourceModal";
import ResourceDetailsView from "./view-details/ResourceDetailsView";
import ClassScheduleCard from "./view-details/class-schedule-card/ClassScheduleCard";
import api, { getErrorMessage } from "../../api/client";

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

function hydrateBooking(b) {
  return {
    ...b,
    start: b.start instanceof Date ? b.start : new Date(b.start),
    end: b.end instanceof Date ? b.end : new Date(b.end),
  };
}

async function uploadImageFile(file) {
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

export default function Rooms({
  role = "user",
  bookings: initialBookings,
  onAddRoom,
  onBookRoom = (room, date) => console.log("Book room:", room.roomName, date),
  onUploadScheduleFile,
}) {
  const location = useLocation();
  const navigate = useNavigate();

  const [rooms, setRooms] = useState([]);
  const [liveBookings, setLiveBookings] = useState([]);
  const [classSchedules, setClassSchedules] = useState([]);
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
        const [roomsRes, bookingsRes, schedulesRes] = await Promise.all([
          api.get("/rooms"),
          initialBookings
            ? Promise.resolve({ data: initialBookings })
            : api.get("/bookings"),
          api.get("/class-schedules"),
        ]);
        if (!ignore) {
          setRooms(Array.isArray(roomsRes.data) ? roomsRes.data : []);
          setLiveBookings(
            Array.isArray(bookingsRes.data)
              ? bookingsRes.data.map(hydrateBooking)
              : []
          );
          setClassSchedules(
            Array.isArray(schedulesRes.data) ? schedulesRes.data : []
          );
        }
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err, "Could not load rooms."));
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => {
      ignore = true;
    };
  }, [initialBookings]);

  // Open ResourceDetailsView automatically when navigated from Overview search
  useEffect(() => {
    const incomingId = location.state?.selectedId;
    if (!incomingId || rooms.length === 0) return;

    const match = rooms.find(
      (r) => r.roomId === incomingId || r.id === incomingId
    );
    if (match) {
      setSelectedRoomId(match.roomId);
      // Clear route state so pressing Back or refreshing doesn't force it open again
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, location.pathname, rooms, navigate]);

  const selectedRoom = rooms.find((r) => r.roomId === selectedRoomId);

  const roomBookings = useMemo(() => {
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
  }, [liveBookings, selectedRoom]);

  const handleCreateRoom = async (formData) => {
    setError("");
    try {
      const uploadedImageUrl = formData.imageFile
        ? await uploadImageFile(formData.imageFile)
        : null;

      const { data: savedRoom } = await api.post("/rooms", {
        roomName: formData.roomName,
        location: formData.location,
        capacity: Number(formData.capacity),
        status: formData.status || "available",
        imageUrl: uploadedImageUrl,
      });

      setRooms((prev) => [...prev, savedRoom]);
      onAddRoom?.(savedRoom, formData.imageFile);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to save room."));
    }
  };

  const handleUpdateRoom = async (patch) => {
    if (!selectedRoom) return;
    setError("");
    try {
      const { data: updated } = await api.patch(
        `/rooms/${selectedRoom.roomId}`,
        patch
      );

      setRooms((prev) =>
        prev.map((r) => (r.roomId === updated.roomId ? updated : r))
      );
    } catch (err) {
      setError(getErrorMessage(err, "Could not update room."));
      throw err;
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (!selectedRoom) return;
    const targetRoomId = selectedRoom.roomId;
    const targetRoomName = selectedRoom.roomName;

    await handleUpdateRoom({ status: newStatus });

    if (newStatus !== "available") {
      if (!initialBookings) {
        try {
          const { data } = await api.get("/bookings");
          setLiveBookings(
            Array.isArray(data) ? data.map(hydrateBooking) : []
          );
          return;
        } catch {
          // Fall through to local cleanup if refresh fails
        }
      }

      setLiveBookings((prev) =>
        prev.filter(
          (b) =>
            b.extendedProps?.roomId !== targetRoomId &&
            b.extendedProps?.room !== targetRoomName
        )
      );
    }
  };

  const handleSaveClassSchedules = async (targetRoomId, schedulesPayload) => {
    setError("");
    try {
      const { data: saved } = await api.put(
        `/class-schedules/${targetRoomId}`,
        { schedules: schedulesPayload }
      );
      setClassSchedules((prev) => [
        ...prev.filter((s) => s.roomId !== targetRoomId),
        ...(Array.isArray(saved) ? saved : []),
      ]);
    } catch (err) {
      setError(getErrorMessage(err, "Could not save class schedule."));
    }
  };

  const handleRemoveImage = async () => {
    if (!selectedRoom?.imageUrl || removingImage) return;
    setError("");
    setRemovingImage(true);
    try {
      await handleUpdateRoom({ imageUrl: null });
    } catch {
      // Error state is already handled in handleUpdateRoom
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
      await handleUpdateRoom({ imageUrl: uploadedImageUrl });
    } catch (err) {
      setError(getErrorMessage(err, "Could not upload image."));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDeleteRoom = async () => {
    if (!selectedRoom) return;
    const targetRoomId = selectedRoom.roomId;
    const targetRoomName = selectedRoom.roomName;
    setError("");

    try {
      await api.delete(`/rooms/${targetRoomId}`);

      setRooms((prev) => prev.filter((r) => r.roomId !== targetRoomId));
      setLiveBookings((prev) =>
        prev.filter(
          (b) =>
            b.extendedProps?.roomId !== targetRoomId &&
            b.extendedProps?.room !== targetRoomName
        )
      );
      setClassSchedules((prev) =>
        prev.filter((s) => s.roomId !== targetRoomId)
      );
      setSelectedRoomId(null);
    } catch (err) {
      setError(getErrorMessage(err, "Could not delete room."));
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
              classSchedules={classSchedules}
              onSaveClassSchedules={handleSaveClassSchedules}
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