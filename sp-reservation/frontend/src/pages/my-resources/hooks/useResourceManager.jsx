// useResourceManager.js
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../../../api/client";
import { hydrateBooking, uploadImageFile } from "../Utils";

export default function useResourceManager({
  endpoint,          // "/equipment" or "/rooms"
  basePath,          // "/equipment" or "/rooms"
  idKey,             // "equipmentId" or "roomId"
  resourceLabel,     // "equipment" or "room"
  selectedId,
  initialBookings,
  onCreated,
  onAfterDelete,
  onAfterStatusChange,
  extraRequests = () => [],
  onExtraLoaded,
}) {
  const location = useLocation();
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [liveBookings, setLiveBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingImage, setRemovingImage] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const [itemsRes, bookingsRes, ...extraRes] = await Promise.all([
          api.get(endpoint),
          initialBookings
            ? Promise.resolve({ data: initialBookings })
            : api.get("/bookings"),
          ...extraRequests(),
        ]);
        if (!ignore) {
          setItems(Array.isArray(itemsRes.data) ? itemsRes.data : []);
          setLiveBookings(
            Array.isArray(bookingsRes.data)
              ? bookingsRes.data.map(hydrateBooking)
              : []
          );
          onExtraLoaded?.(extraRes);
        }
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err, `Could not load ${resourceLabel}s.`));
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => {
      ignore = true;
    };
  }, [initialBookings]);

  useEffect(() => {
    const incomingId = location.state?.selectedId;
    if (!incomingId || items.length === 0) return;

    const match = items.find((item) => item[idKey] === incomingId || item.id === incomingId);
    if (match) {
      navigate(`${basePath}/${match[idKey]}`, { replace: true, state: {} });
    }
  }, [location.state, items, navigate, basePath, idKey]);

  const selectedItem = items.find((item) => item[idKey] === selectedId);

  const handleCreate = async (payload, imageFile) => {
    setError("");
    try {
      const imageUrl = imageFile ? await uploadImageFile(imageFile) : null;
      const { data: saved } = await api.post(endpoint, { ...payload, imageUrl });
      setItems((prev) => [...prev, saved]);
      onCreated?.(saved, imageFile);
    } catch (err) {
      setError(getErrorMessage(err, `Failed to save ${resourceLabel}.`));
    }
  };

  const handleUpdate = async (patch) => {
    if (!selectedItem) return;
    setError("");
    try {
      const { data: updated } = await api.patch(`${endpoint}/${selectedItem[idKey]}`, patch);
      setItems((prev) => prev.map((item) => (item[idKey] === updated[idKey] ? updated : item)));
    } catch (err) {
      setError(getErrorMessage(err, `Could not update ${resourceLabel}.`));
      throw err;
    }
  };

  const handleStatusChange = async (newStatus, notifyUsers = true) => {
    await handleUpdate({ status: newStatus, notifyUsers });
    if (newStatus !== "available" && !initialBookings) {
      try {
        const { data } = await api.get("/bookings");
        setLiveBookings(Array.isArray(data) ? data.map(hydrateBooking) : []);
      } catch {
        onAfterStatusChange?.(selectedItem, setLiveBookings);
      }
    }
  };

  const handleRemoveImage = async () => {
    if (!selectedItem?.imageUrl || removingImage) return;
    setError("");
    setRemovingImage(true);
    try {
      await handleUpdate({ imageUrl: null });
    } catch {
      // Handled in handleUpdate
    } finally {
      setRemovingImage(false);
    }
  };

  const handleUploadImage = async (file) => {
    if (!selectedItem || uploadingImage) return;
    setError("");
    setUploadingImage(true);
    try {
      const uploadedImageUrl = await uploadImageFile(file);
      await handleUpdate({ imageUrl: uploadedImageUrl });
    } catch (err) {
      setError(getErrorMessage(err, "Could not upload image."));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDelete = async (notifyUsers = true) => {
    if (!selectedItem) return;
    setError("");
    try {
      await api.delete(`${endpoint}/${selectedItem[idKey]}`, { params: { notifyUsers } });
      setItems((prev) => prev.filter((item) => item[idKey] !== selectedItem[idKey]));
      onAfterDelete?.(selectedItem, setLiveBookings);
      navigate(basePath, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, `Could not delete ${resourceLabel}.`));
    }
  };

  return {
    items,
    selectedItem,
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
  };
}