// Equipment.jsx
import { useEffect, useMemo, useState } from "react";
import EquipmentHeader from "../page-headers/EquipmentHeader";
import ResourceCatalog from "./ResourceCatalog";
import AddResourceModal from "./AddResourceModal";
import ResourceDetailsView from "./view-details/ResourceDetailsView";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const EQUIPMENT_FORM_FIELDS = [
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

export default function Equipment({
  role = "user",
  bookings = [],
  onAddEquipment,
  onBookEquipment = (item, date) =>
    console.log("Book equipment:", item.equipmentName, date),
}) {
  const [equipmentList, setEquipmentList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [removingImage, setRemovingImage] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const res = await fetch(`${API_URL}/equipment`, {
          credentials: "include",
        });
        if (!res.ok) throw new Error("Failed to load equipment.");
        const data = await res.json();
        if (!ignore) setEquipmentList(data);
      } catch (err) {
        if (!ignore) setError(err.message || "Could not load equipment.");
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => {
      ignore = true;
    };
  }, []);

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

  const handleCreateEquipment = async (formData) => {
    setError("");
    try {
      const uploadedImageUrl = formData.imageFile
        ? await uploadImageFile(formData.imageFile)
        : null;

      const res = await fetch(`${API_URL}/equipment`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          equipmentName: formData.equipmentName,
          description: formData.description || "",
          location: formData.location,
          totalQuantity: Number(formData.totalQuantity),
          status: formData.status || "available",
          imageUrl: uploadedImageUrl,
        }),
      });

      const savedItem = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(savedItem?.detail || "Failed to create equipment.");
      }

      setEquipmentList((prev) => [...prev, savedItem]);
      onAddEquipment?.(savedItem, formData.imageFile);
    } catch (err) {
      setError(err.message || "Failed to save equipment.");
    }
  };

  const handleUpdateEquipment = async (patch) => {
    if (!selectedEquipment) return;
    setError("");
    try {
      const res = await fetch(
        `${API_URL}/equipment/${selectedEquipment.equipmentId}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        }
      );

      const updated = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(updated?.detail || "Failed to update equipment.");
      }

      setEquipmentList((prev) =>
        prev.map((eq) =>
          eq.equipmentId === updated.equipmentId ? updated : eq
        )
      );
    } catch (err) {
      setError(err.message || "Could not update equipment.");
      throw err;
    }
  };

  const handleStatusChange = (newStatus) =>
    handleUpdateEquipment({ status: newStatus });

  const handleRemoveImage = async () => {
    if (!selectedEquipment?.imageUrl || removingImage) return;
    setError("");
    setRemovingImage(true);
    try {
      await handleUpdateEquipment({ imageUrl: null });
    } catch {
      // Error state is already handled in handleUpdateEquipment
    } finally {
      setRemovingImage(false);
    }
  };

  const handleUploadImage = async (file) => {
    if (!selectedEquipment || uploadingImage) return;
    setError("");
    setUploadingImage(true);
    try {
      const uploadedImageUrl = await uploadImageFile(file);
      await handleUpdateEquipment({ imageUrl: uploadedImageUrl });
    } catch (err) {
      setError(err.message || "Could not upload image.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDeleteEquipment = async () => {
    if (!selectedEquipment) return;
    setError("");
    try {
      const res = await fetch(
        `${API_URL}/equipment/${selectedEquipment.equipmentId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.detail || "Failed to delete equipment.");
      }

      setEquipmentList((prev) =>
        prev.filter((eq) => eq.equipmentId !== selectedEquipment.equipmentId)
      );
      setSelectedId(null);
    } catch (err) {
      setError(err.message || "Could not delete equipment.");
    }
  };

  if (selectedEquipment) {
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
          backLabel="Back to Equipment"
          onBack={() => setSelectedId(null)}
          role={role}
          name={selectedEquipment.equipmentName}
          description={selectedEquipment.description}
          hasDescription
          imageUrl={resolveImageUrl(selectedEquipment.imageUrl)}
          status={selectedEquipment.status}
          stats={[
            {
              key: "location",
              label: "Location",
              value: selectedEquipment.location,
              type: "text",
            },
            {
              key: "totalQuantity",
              label: "Total Quantity",
              value: selectedEquipment.totalQuantity,
              type: "number",
              min: 1,
              max: 10000,
            },
          ]}
          emptyImageLabel="No equipment image uploaded"
          onSaveDetails={({ name: equipmentName, ...rest }) =>
            handleUpdateEquipment({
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
          onDelete={handleDeleteEquipment}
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
        mapCardProps={(item) => ({
          id: item.equipmentId,
          name: item.equipmentName,
          description: item.description,
          imageUrl: resolveImageUrl(item.imageUrl),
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