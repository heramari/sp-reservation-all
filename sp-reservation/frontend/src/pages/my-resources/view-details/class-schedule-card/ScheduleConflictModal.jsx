// ScheduleConflictModal.jsx
import { useState } from "react";
import { FOCUS_RING } from "../Styles";

function formatRange(startIso, endIso) {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const date = start.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const sTime = start.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  const eTime = end.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${date} · ${sTime} – ${eTime}`;
}

export default function ScheduleConflictModal({
  roomName,
  conflicts = [],
  isSaving = false,
  onCancel,
  onConfirm,
}) {
  const [sendEmail, setSendEmail] = useState(true);

  if (!conflicts.length) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="schedule-conflict-title"
      onClick={() => !isSaving && onCancel()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[1px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white shadow-xl"
      >
        <div className="border-b border-[#dfe7e3] bg-white px-5 py-4">
          <h4
            id="schedule-conflict-title"
            className="m-0 text-[16px] font-bold text-[#13231c]"
          >
            Schedule Conflict Warning
          </h4>
          <p className="mt-1 mb-0 text-[13px] text-[#5d6f66]">
            Saving will cancel{" "}
            <strong className="text-[#13231c]">
                {conflicts.length} upcoming{" "}
                {conflicts.length === 1 ? "booking" : "bookings"}
            </strong>{" "}
            in <strong className="text-[#13231c]">{roomName || "this room"}</strong>. Past
            bookings are unaffected.
        </p>
        </div>

        <ul className="m-0 max-h-64 list-none divide-y divide-[#f1f5f9] overflow-y-auto px-5 py-2">
          {conflicts.map((c) => (
            <li key={c.bookingId} className="py-2.5 text-[12px]">
              <div className="font-bold text-[#13231c]">{c.ownerName}</div>
              <div className="mt-0.5 text-[#5d6f66]">
                {formatRange(c.startDateTime, c.endDateTime)}
              </div>
              <div className="text-[#7b8b83]">{c.labActivity}</div>
            </li>
          ))}
        </ul>

        <div className="border-t border-[#e5e7eb] bg-[#f9fafb] px-5 py-3">
          <label className="mb-3 flex cursor-pointer items-center gap-2 text-[12px] text-[#374151]">
            <input
              type="checkbox"
              checked={sendEmail}
              disabled={isSaving}
              onChange={(e) => setSendEmail(e.target.checked)}
              className={`h-4 w-4 cursor-pointer rounded border-[#d1d5db] accent-[#dc2626] ${FOCUS_RING}`}
            />
            <span>
              Send email notification to affected{" "}
              {conflicts.length === 1 ? "user" : "users"}
            </span>
          </label>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={isSaving}
              onClick={onCancel}
              className={`cursor-pointer rounded-lg border border-[#d1d5db] bg-white px-3.5 py-2 text-[12px] font-semibold text-[#374151] hover:bg-[#f3f4f6] disabled:opacity-60 ${FOCUS_RING}`}
            >
              Go Back
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={() => onConfirm(sendEmail)}
              className={`cursor-pointer rounded-lg border-0 bg-[#dc2626] px-4 py-2 text-[12px] font-bold text-white hover:bg-[#b91c1c] disabled:opacity-60 ${FOCUS_RING}`}
            >
              {isSaving ? "Saving & Cancelling…" : "Continue"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}