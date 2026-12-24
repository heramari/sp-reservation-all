// ClassScheduleCard.jsx
import { useState } from "react";
import { CARD, FOCUS_RING } from "../Styles";
import { Icon, ICONS } from "./Icon";
import ScheduleBlockCalendar from "./ScheduleBlockCalendar";
import ScheduleBlockTable from "./ScheduleBlockTable";
import ScheduleConflictModal from "./ScheduleConflictModal";
import ScheduleUpload from "./ScheduleUpload";
import { SCHEDULE_TABS } from "./ScheduleUtils";
import useClassSchedule from "./hooks/useClassSchedule";

const TABS = SCHEDULE_TABS(ICONS);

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
  const schedule = useClassSchedule({
    room,
    classSchedules,
    onSaveClassSchedules,
    onSaveClassSchedule,
    onClearClassSchedules,
    onSchedulesApplied,
  });

  const handleParsed = (parsedBlocks) => {
    schedule.handleParsedBlocks(parsedBlocks);
    setActiveTab("form");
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
                blocks={schedule.blocks}
                editingId={schedule.editingId}
                onSelectRange={schedule.handleSelectRange}
                onStartEdit={schedule.setEditingId}
                onCommitName={schedule.handleCommitName}
              />
            </div>

            <div className="min-w-0 flex-1 basis-75">
              <ScheduleBlockTable
                blocks={schedule.blocks}
                editingId={schedule.editingId}
                dirty={schedule.dirty}
                error={schedule.error}
                canClearAll={schedule.canClearAll}
                saving={schedule.checkingConflicts || schedule.applyingSave}
                onRename={schedule.setEditingId}
                onRemove={schedule.handleRemove}
                onSave={schedule.handleSave}
                onDiscard={schedule.handleDiscard}
                onClearAllSaved={schedule.handleClearAllSaved}
              />
            </div>
          </div>
        ) : (
          <ScheduleUpload
            roomId={room?.roomId}
            onParsedBlocks={handleParsed}
            onUploadScheduleFile={onUploadScheduleFile}
          />
        )}
      </section>

      <ScheduleConflictModal
        roomName={room?.roomName}
        conflicts={schedule.conflicts}
        isSaving={schedule.applyingSave}
        onCancel={schedule.handleCancelConflicts}
        onConfirm={schedule.handleConfirmConflicts}
      />
    </>
  );
}