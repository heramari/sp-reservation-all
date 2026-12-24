// useClassSchedule.js
import { useMemo, useRef, useState } from "react";
import api, { getErrorMessage } from "../../../../../api/client";
import {
  expandSchedules,
  groupBlocks,
  hydrateParsedBlocks,
  signature,
} from "../ScheduleUtils";

export default function useClassSchedule({
  room,
  classSchedules,
  onSaveClassSchedules,
  onSaveClassSchedule,
  onClearClassSchedules,
  onSchedulesApplied,
}) {
  const [localSchedules, setLocalSchedules] = useState([]);
  const isLocal = classSchedules === undefined;

  const savedBlocks = useMemo(
    () =>
      expandSchedules(
        (classSchedules ?? localSchedules).filter(
          (item) => item.roomId === room?.roomId
        )
      ),
    [classSchedules, localSchedules, room?.roomId]
  );

  const [blocks, setBlocks] = useState(savedBlocks);
  const [baseline, setBaseline] = useState(savedBlocks);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [checkingConflicts, setCheckingConflicts] = useState(false);
  const [applyingSave, setApplyingSave] = useState(false);
  const [conflicts, setConflicts] = useState([]);
  const [pendingSchedules, setPendingSchedules] = useState(null);

  const nextId = useRef(0);
  const dirty = signature(blocks) !== signature(baseline);

  const canSave =
    isLocal ||
    Boolean(onSaveClassSchedules) ||
    Boolean(onSaveClassSchedule && onClearClassSchedules) ||
    Boolean(onSchedulesApplied);

  const canClearAll =
    isLocal ||
    Boolean(onSaveClassSchedules) ||
    Boolean(onClearClassSchedules) ||
    Boolean(onSchedulesApplied);

  const savedKey = signature(savedBlocks);
  const [synced, setSynced] = useState({ roomId: room?.roomId, savedKey });
  if (synced.roomId !== room?.roomId || synced.savedKey !== savedKey) {
    const roomChanged = synced.roomId !== room?.roomId;
    setSynced({ roomId: room?.roomId, savedKey });
    if (roomChanged || !dirty) {
      setBlocks(savedBlocks);
      setBaseline(savedBlocks);
      setEditingId(null);
      setError("");
      setConflicts([]);
      setPendingSchedules(null);
    }
  }

  const finalizeLocalSavedState = () => {
    const saved = blocks.map((block) => ({ ...block, isNew: false }));
    setBlocks(saved);
    setBaseline(saved);
    setEditingId(null);
    setError("");
    setConflicts([]);
    setPendingSchedules(null);
  };

  const applyScheduleChanges = async (schedules, cancelBookingIds, sendEmail) => {
    setApplyingSave(true);
    setError("");
    try {
      const { data } = await api.put("/class-schedules/apply", {
        roomId: room.roomId,
        schedules,
        cancelBookingIds,
        sendEmail,
      });

      const savedSchedules = data?.schedules ?? schedules;
      const cancelledCount = data?.cancelledCount ?? 0;

      if (onSchedulesApplied) {
        onSchedulesApplied(room.roomId, savedSchedules, cancelledCount);
      } else if (onSaveClassSchedules) {
        onSaveClassSchedules(room.roomId, savedSchedules, cancelledCount);
      }

      finalizeLocalSavedState();
    } catch (err) {
      setError(getErrorMessage(err, "Could not save class schedule."));
    } finally {
      setApplyingSave(false);
    }
  };

  const handleSelectRange = ({ day, start, end }) => {
    const id = `new-${nextId.current++}`;
    setBlocks((prev) => [...prev, { id, name: "", day, start, end, isNew: true }]);
    setEditingId(id);
    setError("");
  };

  const handleParsedBlocks = (parsedBlocks) => {
    const hydrated = hydrateParsedBlocks(parsedBlocks, () => nextId.current++);
    setBlocks((prev) => [...prev, ...hydrated]);
    setEditingId(null);
    setError("");
  };

  const handleCommitName = (id, rawName) => {
    const name = rawName.trim();
    setBlocks((prev) =>
      name
        ? prev.map((b) => (b.id === id ? { ...b, name } : b))
        : prev.filter((b) => b.id !== id || b.name !== "")
    );
    setEditingId((cur) => (cur === id ? null : cur));
    setError("");
  };

  const handleRemove = (id) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
    setEditingId((cur) => (cur === id ? null : cur));
    setError("");
  };

  const handleDiscard = () => {
    setBlocks(baseline);
    setEditingId(null);
    setError("");
  };

  const handleClearAllSaved = () => {
    if (!canClearAll) {
      setError("Clearing schedules is not connected yet.");
      return;
    }
    if (onSaveClassSchedules) onSaveClassSchedules(room.roomId, []);
    else if (onClearClassSchedules) onClearClassSchedules(room.roomId);

    if (isLocal) {
      setLocalSchedules((prev) => prev.filter((i) => i.roomId !== room.roomId));
    }
    setBlocks([]);
    setBaseline([]);
    setEditingId(null);
    setError("");
  };

  const handleSave = async () => {
    if (blocks.some((b) => !b.name.trim())) {
      setError("Give every block a course name before saving.");
      return;
    }
    if (!canSave) {
      setError("Saving is not connected yet.");
      return;
    }

    const schedules = groupBlocks(blocks, room.roomId);
    if (isLocal) {
      setLocalSchedules((prev) => [
        ...prev.filter((i) => i.roomId !== room.roomId),
        ...schedules,
      ]);
      finalizeLocalSavedState();
      return;
    }

    setCheckingConflicts(true);
    setError("");
    try {
      const { data: foundConflicts } = await api.post(
        "/class-schedules/preview-conflicts",
        { roomId: room.roomId, schedules }
      );
      if (Array.isArray(foundConflicts) && foundConflicts.length > 0) {
        setPendingSchedules(schedules);
        setConflicts(foundConflicts);
      } else {
        await applyScheduleChanges(schedules, [], false);
      }
    } catch (err) {
      setError(getErrorMessage(err, "Could not check for booking conflicts."));
    } finally {
      setCheckingConflicts(false);
    }
  };

  const handleConfirmConflicts = async (sendEmail) => {
    if (!pendingSchedules) return;
    await applyScheduleChanges(
      pendingSchedules,
      conflicts.map((c) => c.bookingId),
      sendEmail
    );
  };

  const handleCancelConflicts = () => {
    if (applyingSave) return;
    setConflicts([]);
    setPendingSchedules(null);
  };

  return {
    blocks,
    editingId,
    setEditingId,
    dirty,
    error,
    canClearAll,
    checkingConflicts,
    applyingSave,
    conflicts,
    handleSelectRange,
    handleParsedBlocks,
    handleCommitName,
    handleRemove,
    handleDiscard,
    handleClearAllSaved,
    handleSave,
    handleConfirmConflicts,
    handleCancelConflicts,
  };
}