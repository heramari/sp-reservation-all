// Equipment.jsx
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import EquipmentHeader from "../page-headers/EquipmentHeader";
import ResourceCatalog from "./ResourceCatalog";
import AddResourceModal from "./AddResourceModal";
import ResourceDetailsView from "./view-details/ResourceDetailsView";
import api, { getErrorMessage } from "../../api/client";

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

export default function Equipment({
  role = "user",
  bookings: initialBookings,
  onAddEquipment,
  onBookEquipment = (item, date) =>
    console.log("Book equipment:", item.equipmentName, date),
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const { equipmentId: selectedId } = useParams();

  const [equipmentList, setEquipmentList] = useState([]);
  const [liveBookings, setLiveBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [removingImage, setRemovingImage] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const [eqRes, bookingsRes] = await Promise.all([
          api.get("/equipment"),
          initialBookings
            ? Promise.resolve({ data: initialBookings })
            : api.get("/bookings"),
        ]);
        if (!ignore) {
          setEquipmentList(Array.isArray(eqRes.data) ? eqRes.data : []);
          setLiveBookings(
            Array.isArray(bookingsRes.data)
              ? bookingsRes.data.map(hydrateBooking)
              : []
          );
        }
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err, "Could not load equipment."));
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
    if (!incomingId || equipmentList.length === 0) return;

    const match = equipmentList.find(
      (eq) => eq.equipmentId === incomingId || eq.id === incomingId
    );
    if (match) {
      navigate(`/equipment/${match.equipmentId}`, { replace: true, state: {} });
    }
  }, [location.state, equipmentList, navigate]);

  const selectedEquipment = equipmentList.find(
    (eq) => eq.equipmentId === selectedId
  );

  const equipmentBookings = useMemo(() => {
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
  }, [liveBookings, selectedEquipment]);

  const handleCreateEquipment = async (formData) => {
    setError("");
    try {
      const uploadedImageUrl = formData.imageFile
        ? await uploadImageFile(formData.imageFile)
        : null;

      const { data: savedItem } = await api.post("/equipment", {
        equipmentName: formData.equipmentName,
        description: formData.description || "",
        location: formData.location,
        totalQuantity: Number(formData.totalQuantity),
        status: formData.status || "available",
        imageUrl: uploadedImageUrl,
      });

      setEquipmentList((prev) => [...prev, savedItem]);
      onAddEquipment?.(savedItem, formData.imageFile);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to save equipment."));
    }
  };

  const handleUpdateEquipment = async (patch) => {
    if (!selectedEquipment) return;
    setError("");
    try {
      const { data: updated } = await api.patch(
        `/equipment/${selectedEquipment.equipmentId}`,
        patch
      );

      setEquipmentList((prev) =>
        prev.map((eq) =>
          eq.equipmentId === updated.equipmentId ? updated : eq
        )
      );
    } catch (err) {
      setError(getErrorMessage(err, "Could not update equipment."));
      throw err;
    }
  };

  const handleStatusChange = async (newStatus, notifyUsers = true) => {
    await handleUpdateEquipment({ status: newStatus, notifyUsers });

    if (newStatus !== "available" && !initialBookings) {
      try {
        const { data } = await api.get("/bookings");
        setLiveBookings(
          Array.isArray(data) ? data.map(hydrateBooking) : []
        );
      } catch {
        // Non-blocking: calendar will still refresh on next navigation
      }
    }
  };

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
      setError(getErrorMessage(err, "Could not upload image."));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDeleteEquipment = async (notifyUsers = true) => {
    if (!selectedEquipment) return;
    setError("");
    try {
      await api.delete(`/equipment/${selectedEquipment.equipmentId}`, {
        params: { notifyUsers },
      });

      setEquipmentList((prev) =>
        prev.filter((eq) => eq.equipmentId !== selectedEquipment.equipmentId)
      );
      navigate("/equipment", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Could not delete equipment."));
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
          onBack={() => navigate("/equipment")}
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
          onSubmit={handleCreateEquipment}
        />
      )}
    </>
  );
}