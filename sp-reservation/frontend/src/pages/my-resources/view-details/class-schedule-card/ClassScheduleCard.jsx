// ClassScheduleCard.jsx
import { useMemo, useRef, useState } from "react";
import api, { getErrorMessage } from "../../../../api/client";
import { CARD, FOCUS_RING } from "../Styles";
import { Icon, ICONS } from "./Icon";
import ScheduleBlockCalendar from "./ScheduleBlockCalendar";
import ScheduleBlockTable from "./ScheduleBlockTable";
import ScheduleConflictModal from "./ScheduleConflictModal";
import ScheduleUpload from "./ScheduleUpload";
import { expandSchedules, groupBlocks, signature } from "./ScheduleUtils";

const TABS = [
  { id: "form", label: "Schedule Calendar Form", icon: ICONS.calendar },
  { id: "upload", label: "Upload Schedule", icon: ICONS.upload },
];

export default function ClassScheduleCard({
  room,
  classSchedules,
  onSaveClassSchedules,
  onSaveClassSchedule,
  onClearClassSchedules,
  onSchedulesApplied,
  onUploadScheduleFile,
}) {
  const [activeTab, setActiveTab] = useState("form");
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

  // Conflict preview modal state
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

  const handleSelectRange = ({ day, start, end }) => {
    const id = `new-${nextId.current++}`;
    setBlocks((previous) => [
      ...previous,
      { id, name: "", day, start, end, isNew: true },
    ]);
    setEditingId(id);
    setError("");
  };

  const handleParsedBlocks = (parsedBlocks) => {
    const hydrated = parsedBlocks.map((b) => ({
      id: `ocr-${nextId.current++}`,
      name: b.name || "",
      day: b.day,
      start: b.start,
      end: b.end,
      isNew: true,
    }));
    setBlocks((previous) => [...previous, ...hydrated]);
    setEditingId(null);
    setError("");
    setActiveTab("form");
  };

  const handleCommitName = (id, rawName) => {
    const name = rawName.trim();
    setBlocks((previous) =>
      name
        ? previous.map((block) => (block.id === id ? { ...block, name } : block))
        : previous.filter((block) => block.id !== id || block.name !== "")
    );
    setEditingId((current) => (current === id ? null : current));
    setError("");
  };

  const handleRemove = (id) => {
    setBlocks((previous) => previous.filter((block) => block.id !== id));
    setEditingId((current) => (current === id ? null : current));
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

    if (onSaveClassSchedules) {
      onSaveClassSchedules(room.roomId, []);
    } else if (onClearClassSchedules) {
      onClearClassSchedules(room.roomId);
    }

    if (isLocal) {
      setLocalSchedules((previous) =>
        previous.filter((item) => item.roomId !== room.roomId)
      );
    }

    setBlocks([]);
    setBaseline([]);
    setEditingId(null);
    setError("");
  };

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

  const handleSave = async () => {
    if (blocks.some((block) => !block.name.trim())) {
      setError("Give every block a course name before saving.");
      return;
    }

    if (!canSave) {
      setError("Saving is not connected yet.");
      return;
    }

    const schedules = groupBlocks(blocks, room.roomId);

    // Local-only mode skips backend conflict check
    if (isLocal) {
      setLocalSchedules((previous) => [
        ...previous.filter((item) => item.roomId !== room.roomId),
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
        {
          roomId: room.roomId,
          schedules,
        }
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

  return (
    <>
      <section className={`${CARD} overflow-x-clip`}>
        <div className="border-b border-[#dfe7e3] bg-white px-6 py-5">
          <h3 className="m-0 text-xl font-bold text-[#13231c]">
            Admin Class Schedule &amp; Blocked Hours
          </h3>
          <p className="mb-4 mt-1.5 text-sm text-[#5d6f66]">
            Block class hours so students cannot book{" "}
            <strong>{room?.roomName || "this room"}</strong> during them.
          </p>

          <div
            className="flex w-fit max-w-full flex-wrap gap-1.5 rounded-[14px] border border-[#dfe7e3] bg-[#f1f5f3] p-1.5"
            aria-label="Schedule entry method"
          >
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={
                  "inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[10px] border-0 px-5 text-sm font-semibold transition-colors " +
                  FOCUS_RING +
                  (activeTab === tab.id
                    ? " bg-[#00b95c] text-white shadow-[0_1px_4px_rgba(0,0,0,0.14)]"
                    : " bg-transparent text-[#5d6f66] hover:bg-[#e5ece8]")
                }
              >
                <Icon path={tab.icon} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {activeTab === "form" ? (
          <div className="flex flex-wrap items-start gap-6 p-6">
            <div className="min-w-0 flex-[1.6_1_440px]">
              <ScheduleBlockCalendar
                blocks={blocks}
                editingId={editingId}
                onSelectRange={handleSelectRange}
                onStartEdit={setEditingId}
                onCommitName={handleCommitName}
              />
            </div>

            <div className="min-w-0 flex-1 basis-75">
              <ScheduleBlockTable
                blocks={blocks}
                editingId={editingId}
                dirty={dirty}
                error={error}
                canClearAll={canClearAll}
                saving={checkingConflicts || applyingSave}
                onRename={setEditingId}
                onRemove={handleRemove}
                onSave={handleSave}
                onDiscard={handleDiscard}
                onClearAllSaved={handleClearAllSaved}
              />
            </div>
          </div>
        ) : (
          <ScheduleUpload
            roomId={room?.roomId}
            onParsedBlocks={handleParsedBlocks}
            onUploadScheduleFile={onUploadScheduleFile}
          />
        )}
      </section>

      <ScheduleConflictModal
        roomName={room?.roomName}
        conflicts={conflicts}
        isSaving={applyingSave}
        onCancel={handleCancelConflicts}
        onConfirm={handleConfirmConflicts}
      />
    </>
  );
}