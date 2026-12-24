// Rooms.jsx
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import RoomsHeader from "../page-headers/RoomsHeader";
import ResourceCatalog from "./ResourceCatalog";
import AddResourceModal from "./AddResourceModal";
import ResourceDetailsView from "./view-details/ResourceDetailsView";
import ClassScheduleCard from "./view-details/class-schedule-card/ClassScheduleCard";
import useResourceManager from "./hooks/useResourceManager";
import api, { getErrorMessage } from "../../api/client";
import {
  ROOM_FORM_FIELDS,
  resolveImageUrl,
  getRoomBookings,
  getRoomStats,
  mapRoomCardProps,
} from "./Utils";

const filterOutRoomBookings = (room) => (prev) =>
  prev.filter(
    (b) =>
      b.extendedProps?.roomId !== room.roomId &&
      b.extendedProps?.room !== room.roomName
  );

export default function Rooms({
  role = "user",
  bookings: initialBookings,
  onAddRoom,
  onBookRoom = (room, date) => console.log("Book room:", room.roomName, date),
  onUploadScheduleFile,
}) {
  const navigate = useNavigate();
  const { roomId: selectedRoomId } = useParams();
  const [classSchedules, setClassSchedules] = useState([]);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const {
    items: rooms,
    selectedItem: selectedRoom,
    liveBookings,
    loading,
    error,
    setError,
    removingImage,
    uploadingImage,
    handleCreate,
    handleUpdate,
    handleStatusChange,
    handleRemoveImage,
    handleUploadImage,
    handleDelete,
  } = useResourceManager({
    endpoint: "/rooms",
    basePath: "/rooms",
    idKey: "roomId",
    resourceLabel: "room",
    selectedId: selectedRoomId,
    initialBookings,
    onCreated: onAddRoom,
    extraRequests: () => [api.get("/class-schedules")],
    onExtraLoaded: ([schedulesRes]) => {
      setClassSchedules(
        Array.isArray(schedulesRes?.data) ? schedulesRes.data : []
      );
    },
    onAfterStatusChange: (room, setLiveBookings) => {
      setLiveBookings(filterOutRoomBookings(room));
    },
    onAfterDelete: (room, setLiveBookings) => {
      setLiveBookings(filterOutRoomBookings(room));
      setClassSchedules((prev) => prev.filter((s) => s.roomId !== room.roomId));
    },
  });

  const roomBookings = useMemo(
    () => getRoomBookings(liveBookings, selectedRoom),
    [liveBookings, selectedRoom]
  );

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

  const errorBanner = error && (
    <p
      role="alert"
      className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
    >
      {error}
    </p>
  );

  if (selectedRoom) {
    return (
      <>
        {errorBanner}
        <ResourceDetailsView
          backLabel="Back to Rooms"
          onBack={() => navigate("/rooms")}
          role={role}
          name={selectedRoom.roomName}
          imageUrl={resolveImageUrl(selectedRoom.imageUrl)}
          status={selectedRoom.status}
          stats={getRoomStats(selectedRoom)}
          emptyImageLabel="No room image uploaded"
          onSaveDetails={({ name: roomName, ...rest }) =>
            handleUpdate({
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
          onDelete={handleDelete}
        />
      </>
    );
  }

  return (
    <>
      {errorBanner}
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
        mapCardProps={mapRoomCardProps}
        onViewDetails={(room) => navigate(`/rooms/${room.roomId}`)}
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
          onSubmit={(formData) =>
            handleCreate(
              {
                roomName: formData.roomName,
                location: formData.location,
                capacity: Number(formData.capacity),
                status: formData.status || "available",
              },
              formData.imageFile
            )
          }
        />
      )}
    </>
  );
}