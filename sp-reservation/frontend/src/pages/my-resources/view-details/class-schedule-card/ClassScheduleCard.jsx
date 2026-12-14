import { useMemo, useRef, useState } from "react";
import { CARD, FOCUS_RING } from "../Styles";
import { Icon, ICONS } from "./Icon";
import ScheduleBlockCalendar from "./ScheduleBlockCalendar";
import ScheduleBlockTable from "./ScheduleBlockTable";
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
  onUploadScheduleFile,
}) {
  const [activeTab, setActiveTab] = useState("form");

  // Used when the parent doesn't pass `classSchedules`
  const [localSchedules, setLocalSchedules] = useState([]);
  const isLocal = classSchedules === undefined;

  // What is saved for this room, as one block per day
  const savedBlocks = useMemo(
    () =>
      expandSchedules(
        (classSchedules ?? localSchedules).filter((item) => item.roomId === room?.roomId)
      ),
    [classSchedules, localSchedules, room?.roomId]
  );

  const [blocks, setBlocks] = useState(savedBlocks); // what is on the calendar now
  const [baseline, setBaseline] = useState(savedBlocks); // what was last saved
  const [editingId, setEditingId] = useState(null); // block whose name box is open
  const [error, setError] = useState("");
  const nextId = useRef(0);

  const dirty = signature(blocks) !== signature(baseline);

  const canSave =
    isLocal ||
    Boolean(onSaveClassSchedules) ||
    Boolean(onSaveClassSchedule && onClearClassSchedules);

  const canClearAll =
    isLocal || Boolean(onSaveClassSchedules) || Boolean(onClearClassSchedules);

  // Start over when the room changes, or when saved data changes from outside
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
    }
  }

  // A drag on the calendar: add an unnamed block and open its name box
  const handleSelectRange = ({ day, start, end }) => {
    const id = `new-${nextId.current++}`;
    setBlocks((previous) => [...previous, { id, name: "", day, start, end, isNew: true }]);
    setEditingId(id);
    setError("");
  };

  // Enter or clicking away keeps the name. Only close editingId if it still belongs to THIS block
  // so blurring an older block doesn't close a newly dragged block's input.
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

  // Wipes all saved schedules for this room (e.g., when a new semester starts)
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

  const handleSave = () => {
    if (blocks.some((block) => !block.name.trim())) {
      setError("Give every block a course name before saving.");
      return;
    }

    if (!canSave) {
      setError("Saving is not connected yet.");
      return;
    }

    const schedules = groupBlocks(blocks, room.roomId);

    if (onSaveClassSchedules) {
      onSaveClassSchedules(room.roomId, schedules);
    } else if (onSaveClassSchedule && onClearClassSchedules) {
      onClearClassSchedules(room.roomId);
      schedules.forEach((schedule) => onSaveClassSchedule(schedule));
    }

    if (isLocal) {
      setLocalSchedules((previous) => [
        ...previous.filter((item) => item.roomId !== room.roomId),
        ...schedules,
      ]);
    }

    const saved = blocks.map((block) => ({ ...block, isNew: false }));
    setBlocks(saved);
    setBaseline(saved);
    setEditingId(null);
    setError("");
  };

  return (
    <section className={`${CARD} overflow-hidden`}>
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
          <div className="min-w-[min(100%,440px)] flex-[1.6_1_0]">
            <ScheduleBlockCalendar
              blocks={blocks}
              editingId={editingId}
              onSelectRange={handleSelectRange}
              onStartEdit={setEditingId}
              onCommitName={handleCommitName}
            />
          </div>

          <div className="min-w-[min(100%,300px)] flex-1">
            <ScheduleBlockTable
              blocks={blocks}
              editingId={editingId}
              dirty={dirty}
              error={error}
              canClearAll={canClearAll}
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
          onUploadScheduleFile={onUploadScheduleFile}
        />
      )}
    </section>
  );
}