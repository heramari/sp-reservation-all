// Equipment.jsx
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import EquipmentHeader from "../page-headers/EquipmentHeader";
import ResourceCatalog from "./ResourceCatalog";
import AddResourceModal from "./AddResourceModal";
import ResourceDetailsView from "./view-details/ResourceDetailsView";
import useResourceManager from "./hooks/useResourceManager";
import {
  EQUIPMENT_FORM_FIELDS,
  resolveImageUrl,
  getEquipmentBookings,
  getEquipmentStats,
  mapEquipmentCardProps,
} from "./Utils";

export default function Equipment({
  role = "user",
  bookings: initialBookings,
  onAddEquipment,
  onBookEquipment = (item, date) =>
    console.log("Book equipment:", item.equipmentName, date),
}) {
  const navigate = useNavigate();
  const { equipmentId: selectedId } = useParams();
  const [isAddOpen, setIsAddOpen] = useState(false);

  const {
    items: equipmentList,
    selectedItem: selectedEquipment,
    liveBookings,
    loading,
    error,
    removingImage,
    uploadingImage,
    handleCreate,
    handleUpdate,
    handleStatusChange,
    handleRemoveImage,
    handleUploadImage,
    handleDelete,
  } = useResourceManager({
    endpoint: "/equipment",
    basePath: "/equipment",
    idKey: "equipmentId",
    resourceLabel: "equipment",
    selectedId,
    initialBookings,
    onCreated: onAddEquipment,
  });

  const equipmentBookings = useMemo(
    () => getEquipmentBookings(liveBookings, selectedEquipment),
    [liveBookings, selectedEquipment]
  );

  const errorBanner = error && (
    <p
      role="alert"
      className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
    >
      {error}
    </p>
  );

  if (selectedEquipment) {
    return (
      <>
        {errorBanner}
        <ResourceDetailsView
          backLabel="Back to Equipment"
          onBack={() => navigate("/equipment")}
          role={role}
          name={selectedEquipment.equipmentName}
          description={selectedEquipment.description}
          hasDescription
          imageUrl={resolveImageUrl(selectedEquipment.imageUrl)}
          status={selectedEquipment.status}
          stats={getEquipmentStats(selectedEquipment)}
          emptyImageLabel="No equipment image uploaded"
          onSaveDetails={({ name: equipmentName, ...rest }) =>
            handleUpdate({
              ...(equipmentName !== undefined ? { equipmentName } : {}),
              ...rest,
            })
          }
          onStatusChange={handleStatusChange}
          onRemoveImage={handleRemoveImage}
          removingImage={removingImage}
          onUploadImage={handleUploadImage}
          uploadingImage={uploadingImage}
          availabilityTitle="Equipment Availability Calendar"
          resourceNoun="equipment"
          bookings={equipmentBookings}
          onBookNow={(date) => onBookEquipment(selectedEquipment, date)}
          deleteTitle="Remove Equipment"
          deleteDescription="Deleting this equipment will remove it from records and existing bookings."
          onDelete={handleDelete}
        />
      </>
    );
  }

  return (
    <>
      {errorBanner}
      <ResourceCatalog
        header={<EquipmentHeader />}
        items={equipmentList}
        role={role}
        searchPlaceholder="Search equipment"
        emptyMessage={
          loading
            ? "Loading equipment..."
            : "No equipment found. Add equipment to get started."
        }
        getSearchText={(item) =>
          [item.equipmentName, item.description, item.location].join(" ")
        }
        mapCardProps={mapEquipmentCardProps}
        onViewDetails={(item) => navigate(`/equipment/${item.equipmentId}`)}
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
          onSubmit={(formData) =>
            handleCreate(
              {
                equipmentName: formData.equipmentName,
                description: formData.description || "",
                location: formData.location,
                totalQuantity: Number(formData.totalQuantity),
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