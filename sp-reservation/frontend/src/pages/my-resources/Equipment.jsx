import { useMemo, useState } from "react";
import EquipmentHeader from "../page-headers/EquipmentHeader";
import ResourceCatalog from "./ResourceCatalog";
import AddResourceModal from "./AddResourceModal";
import { PLACEHOLDER_EQUIPMENT } from "./Data";
import { PLACEHOLDER_EVENTS } from "../my-labcalendar/Data";
import ResourceDetailsView from "./view-details/ResourceDetailsView";

const EQUIPMENT_FORM_FIELDS = [
  {
    name: "equipmentName",
    label: "Equipment Name",
    type: "text",
    placeholder: "e.g., Olympus Fluorescence Microscope",
    required: true,
  },
  {
    name: "description",
    label: "Description",
    type: "textarea",
    placeholder: "Brief specs, model number, or usage notes...",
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
    placeholder: "e.g., 5",
    min: 1,
    required: true,
  },
];

export default function Equipment({
  role = "user",
  equipment: initialEquipment = PLACEHOLDER_EQUIPMENT,
  bookings = PLACEHOLDER_EVENTS,
  onAddEquipment,
  onBookEquipment = (item, date) =>
    console.log("Book equipment:", item.equipmentName, date),
}) {
  const [equipmentList, setEquipmentList] = useState(initialEquipment);
  const [selectedId, setSelectedId] = useState(null);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const selectedEquipment = equipmentList.find(
    (eq) => eq.equipmentId === selectedId
  );

  const equipmentBookings = useMemo(
    () =>
      selectedEquipment
        ? bookings.filter((b) =>
            b.extendedProps?.equipment
              ?.toLowerCase()
              .includes(selectedEquipment.equipmentName.toLowerCase())
          )
        : [],
    [bookings, selectedEquipment]
  );

  const handleCreateEquipment = (formData) => {
    const newEquipment = {
      equipmentId: `eq-${Date.now()}`,
      equipmentName: formData.equipmentName,
      description: formData.description,
      location: formData.location,
      totalQuantity: formData.totalQuantity,
      status: formData.status,
      imageUrl: formData.imageUrl,
    };

    setEquipmentList((prev) => [...prev, newEquipment]);
    onAddEquipment?.(newEquipment, formData.imageFile);
  };

  const handleStatusChange = (newStatus) => {
    setEquipmentList((prev) =>
      prev.map((eq) =>
        eq.equipmentId === selectedEquipment.equipmentId
          ? { ...eq, status: newStatus }
          : eq
      )
    );
  };

  const handleDeleteEquipment = () => {
    setEquipmentList((prev) =>
      prev.filter((eq) => eq.equipmentId !== selectedEquipment.equipmentId)
    );
    setSelectedId(null);
  };

  if (selectedEquipment) {
    return (
      <ResourceDetailsView
        backLabel="Back to Equipment"
        onBack={() => setSelectedId(null)}
        role={role}
        name={selectedEquipment.equipmentName}
        description={selectedEquipment.description}
        imageUrl={selectedEquipment.imageUrl}
        status={selectedEquipment.status}
        stats={[
          { label: "Location", value: selectedEquipment.location },
          { label: "Total Quantity", value: selectedEquipment.totalQuantity },
        ]}
        emptyImageLabel="No equipment image uploaded"
        onStatusChange={handleStatusChange}
        availabilityTitle="Equipment Availability Calendar"
        resourceNoun="equipment"
        bookings={equipmentBookings}
        onBookNow={(date) => onBookEquipment(selectedEquipment, date)}
        deleteTitle="Remove Equipment"
        deleteDescription="Deleting this equipment will remove it from records and existing bookings."
        onDelete={handleDeleteEquipment}
      />
    );
  }

  return (
    <>
      <ResourceCatalog
        header={<EquipmentHeader />}
        items={equipmentList}
        role={role}
        searchPlaceholder="Search equipment"
        emptyMessage="No equipment matches your search."
        getSearchText={(item) =>
          [item.equipmentName, item.description, item.location].join(" ")
        }
        mapCardProps={(item) => ({
          id: item.equipmentId,
          name: item.equipmentName,
          description: item.description,
          imageUrl: item.imageUrl,
          status: item.status,
          meta: [
            { icon: "pin", text: item.location },
            { icon: "box", text: `Qty: ${item.totalQuantity}` },
          ],
        })}
        onViewDetails={(item) => setSelectedId(item.equipmentId)}
        onAdd={() => setIsAddOpen(true)}
      />

      {role === "admin" && (
        <AddResourceModal
          isOpen={isAddOpen}
          title="Add New Equipment"
          subtitle="Add a piece of laboratory equipment to the inventory."
          submitLabel="Add Equipment"
          fields={EQUIPMENT_FORM_FIELDS}
          onClose={() => setIsAddOpen(false)}
          onSubmit={handleCreateEquipment}
        />
      )}
    </>
  );
}