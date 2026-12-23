import { useState } from "react";
import { DAYS, formatTime } from "./ScheduleUtils";

const DAY_LABELS = Object.fromEntries(DAYS.map((d) => [d.id, d.label]));

export default function ClassBlocksList({
  blocks,
  hasUnsavedChanges,
  onRemoveBlock,
  onSaveSchedule,
  onDiscardChanges,
  onClearAllSaved,
}) {
  const [confirmingClearAll, setConfirmingClearAll] = useState(false);

  const uniqueCourses = new Set(
    blocks.map((b) => b.name.trim().toLowerCase()).filter(Boolean)
  ).size;

  const hasBlocks = blocks.length > 0;
  const hasUnnamed = blocks.some((b) => !b.name.trim());

  const handleConfirmClearAll = () => {
    onClearAllSaved?.();
    setConfirmingClearAll(false);
  };

  return (
    <aside className="flex flex-col rounded-2xl border border-[#dfe7e3] bg-white p-5">
      {/* Header */}
      <div className="mb-3">
        <h4 className="m-0 text-[15px] font-bold text-[#13231c]">
          Class blocks
        </h4>
        <p className="mt-0.5 mb-0 text-[12px] text-[#5d6f66]">
          {blocks.length} {blocks.length === 1 ? "block" : "blocks"} ·{" "}
          {uniqueCourses} {uniqueCourses === 1 ? "course" : "courses"}
        </p>
      </div>

      {/* Table Header & Rows */}
      {hasBlocks ? (
        <div className="overflow-hidden rounded-xl border border-[#dfe7e3]">
          <div className="grid grid-cols-[1fr_1.4fr_28px] bg-[#f1f5f3] px-3.5 py-2 text-[11px] font-bold text-[#5d6f66]">
            <span>Course</span>
            <span>Time</span>
            <span className="sr-only">Remove</span>
          </div>

          <ul className="m-0 divide-y divide-[#edf1ef] p-0 list-none">
            {blocks.map((block) => (
              <li
                key={block.id}
                className="grid grid-cols-[1fr_1.4fr_28px] items-center px-3.5 py-2.5 text-[12px]"
              >
                <span
                  className={
                    block.name.trim()
                      ? "truncate font-bold text-[#13231c]"
                      : "italic text-[#b42323]"
                  }
                >
                  {block.name.trim() || "Unnamed"}
                </span>

                <div className="leading-tight">
                  <div className="font-bold text-[#13231c]">
                    {DAY_LABELS[block.day]}
                  </div>
                  <div className="text-[11px] text-[#5d6f66]">
                    {formatTime(block.start)} – {formatTime(block.end)}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveBlock(block.id)}
                  aria-label={`Remove ${block.name || "unnamed"} block`}
                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-[14px] text-[#b42323] hover:bg-[#fdecec]"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-[#cbd8d1] bg-[#f6faf8] px-4 py-6 text-center text-[12px] text-[#5d6f66]">
          No class blocks scheduled yet.
        </p>
      )}

      {/* Primary Action Slot: Save schedule -> Clear entire schedule after saving */}
      <div className="mt-4">
        {hasUnsavedChanges ? (
          <button
            type="button"
            disabled={hasUnnamed}
            onClick={() => {
              setConfirmingClearAll(false);
              onSaveSchedule?.();
            }}
            className="min-h-11 w-full cursor-pointer rounded-xl border-0 bg-[#00b95c] px-4 text-[13px] font-bold text-white transition-colors hover:bg-[#00a651] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Save schedule
          </button>
        ) : confirmingClearAll ? (
          <div
            role="alert"
            className="rounded-xl border border-[#f0b8b8] bg-[#fdecec] p-3 text-left"
          >
            <p className="m-0 text-[12px] font-semibold text-[#a11d1d]">
              Remove all {blocks.length} saved class blocks for a new semester?
              This cannot be undone.
            </p>
            <div className="mt-2.5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmingClearAll(false)}
                className="cursor-pointer rounded-lg border border-[#cbd8d1] bg-white px-3 py-1.5 text-[11px] font-bold text-[#13231c] hover:bg-[#f1f5f3]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmClearAll}
                className="cursor-pointer rounded-lg border-0 bg-[#b42323] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#991b1b]"
              >
                Yes, clear schedule
              </button>
            </div>
          </div>
        ) : hasBlocks ? (
          <button
            type="button"
            onClick={() => setConfirmingClearAll(true)}
            className="min-h-11 w-full cursor-pointer rounded-xl border border-[#f0b8b8] bg-[#fdecec] px-4 text-[13px] font-bold text-[#b42323] transition-colors hover:bg-[#fbd5d5]"
          >
            Clear entire schedule
          </button>
        ) : (
          <button
            type="button"
            disabled
            className="min-h-11 w-full cursor-not-allowed rounded-xl border-0 bg-[#00b95c] px-4 text-[13px] font-bold text-white opacity-45"
          >
            Save schedule
          </button>
        )}
      </div>

      {/* Secondary Status / Discard */}
      <div className="mt-3 text-center">
        {hasUnsavedChanges ? (
          <button
            type="button"
            onClick={() => {
              setConfirmingClearAll(false);
              onDiscardChanges?.();
            }}
            className="cursor-pointer border-0 bg-transparent text-[12px] font-semibold text-[#13231c] hover:underline"
          >
            Remove ALL changes
          </button>
        ) : (
          <span className="text-[12px] text-[#5d6f66]">All changes saved</span>
        )}
      </div>
    </aside>
  );
}