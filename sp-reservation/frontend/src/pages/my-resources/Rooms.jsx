import { useMemo, useState } from "react";
import RoomsHeader from "../page-headers/RoomsHeader";
import ResourceCatalog from "./ResourceCatalog";
import AddResourceModal from "./AddResourceModal";
import { PLACEHOLDER_ROOMS } from "./Data";
import { PLACEHOLDER_EVENTS } from "../my-labcalendar/Data";
import ResourceDetailsView from "./view-details/ResourceDetailsView";
import ClassScheduleCard from "./view-details/class-schedule-card/ClassScheduleCard";

const ROOM_FORM_FIELDS = [
  {
    name: "roomName",
    label: "Room Name",
    type: "text",
    placeholder: "e.g., Room 134a or Molecular Biology Lab",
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

export default function Rooms({
  role = "user",
  rooms: initialRooms = PLACEHOLDER_ROOMS,
  bookings = PLACEHOLDER_EVENTS,
  onAddRoom,
  onBookRoom = (room, date) => console.log("Book room:", room.roomName, date),
  onSaveClassSchedule,
  onUploadScheduleFile,
}) {
  const [rooms, setRooms] = useState(initialRooms);
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const selectedRoom = rooms.find((r) => r.roomId === selectedRoomId);

  const roomBookings = useMemo(
    () =>
      selectedRoom
        ? bookings.filter((b) => b.extendedProps?.room === selectedRoom.roomName)
        : [],
    [bookings, selectedRoom]
  );

  const handleCreateRoom = (formData) => {
    const newRoom = {
      roomId: `room-${Date.now()}`,
      roomName: formData.roomName,
      location: formData.location,
      capacity: formData.capacity,
      status: formData.status,
      imageUrl: formData.imageUrl,
    };

    setRooms((prev) => [...prev, newRoom]);
    onAddRoom?.(newRoom, formData.imageFile);
  };

  const handleStatusChange = (newStatus) => {
    setRooms((prev) =>
      prev.map((r) =>
        r.roomId === selectedRoom.roomId ? { ...r, status: newStatus } : r
      )
    );
  };

  const handleDeleteRoom = () => {
    setRooms((prev) => prev.filter((r) => r.roomId !== selectedRoom.roomId));
    setSelectedRoomId(null);
  };

  if (selectedRoom) {
    return (
      <ResourceDetailsView
        backLabel="Back to Rooms"
        onBack={() => setSelectedRoomId(null)}
        role={role}
        name={selectedRoom.roomName}
        imageUrl={selectedRoom.imageUrl}
        status={selectedRoom.status}
        stats={[
          { label: "Location", value: selectedRoom.location },
          { label: "Capacity", value: selectedRoom.capacity },
        ]}
        emptyImageLabel="No room image uploaded"
        onStatusChange={handleStatusChange}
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
    );
  }

  return (
    <>
      <ResourceCatalog
        header={<RoomsHeader />}
        items={rooms}
        role={role}
        searchPlaceholder="Search rooms"
        emptyMessage="No rooms match your search."
        getSearchText={(room) => [room.roomName, room.location].join(" ")}
        mapCardProps={(room) => ({
          id: room.roomId,
          name: room.roomName,
          imageUrl: room.imageUrl,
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