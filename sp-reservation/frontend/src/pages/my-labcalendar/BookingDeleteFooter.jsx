// BookingDeleteFooter.jsx
import { useEffect, useState } from "react";
import { FOCUS_RING } from "./Styles";
import { CANCELLATION_REASONS } from "./Utils";

export default function BookingDeleteFooter({
  booking,
  isMine,
  isAdmin,
  isDeleting,
  onConfirm,
}) {
  const [confirming, setConfirming] = useState(false);
  const [sendEmail, setSendEmail] = useState(true);
  const [selectedReason, setSelectedReason] = useState(CANCELLATION_REASONS[0]);
  const [customReason, setCustomReason] = useState("");

  useEffect(() => {
    setConfirming(false);
    setSendEmail(true);
    setSelectedReason(CANCELLATION_REASONS[0]);
    setCustomReason("");
  }, [booking]);

  const ownerName = booking.extendedProps?.ownerName || "the user";
  const isAdminCancellingOther = isAdmin && !isMine;
  const requiresReason = isAdminCancellingOther && sendEmail;
  const isCustomInvalid =
    requiresReason && selectedReason === "__other__" && !customReason.trim();

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (isDeleting) return;

    let finalReason = "";
    if (requiresReason) {
      finalReason =
        selectedReason === "__other__" ? customReason.trim() : selectedReason;
      if (!finalReason) return;
    }

    const ok = await onConfirm(finalReason, sendEmail);
    if (!ok) setConfirming(false);
  };

  if (!confirming) {
    return (
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className={`cursor-pointer rounded-lg border-0 bg-[#dc2626] px-4 py-2 text-[12px] font-bold text-white transition-colors hover:bg-[#b91c1c] ${FOCUS_RING}`}
        >
          Delete Booking
        </button>
      </div>
    );
  }

  if (!isAdminCancellingOther) {
    return (
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <p className="m-0 text-[12px] font-semibold text-[#991b1b]">
          Delete this booking?
        </p>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={isDeleting}
            onClick={() => setConfirming(false)}
            className={`cursor-pointer rounded-lg border border-[#d1d5db] bg-white px-3.5 py-2 text-[12px] font-semibold text-[#374151] transition-colors hover:bg-[#f3f4f6] disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING}`}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={handleSubmit}
            className={`cursor-pointer rounded-lg border-0 bg-[#dc2626] px-4 py-2 text-[12px] font-bold text-white transition-colors hover:bg-[#b91c1c] disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING}`}
          >
            {isDeleting ? "Deleting…" : "Yes, Delete"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
      <label className="flex cursor-pointer items-center gap-2 text-[12px] font-normal text-[#6b7280]">
        <input
          type="checkbox"
          checked={sendEmail}
          disabled={isDeleting}
          onChange={(e) => setSendEmail(e.target.checked)}
          className={`h-4 w-4 cursor-pointer rounded border-[#d1d5db] accent-[#dc2626] ${FOCUS_RING}`}
        />
        <span>
          Send email notification to{" "}
          <span className="font-semibold text-[#374151]">{ownerName}</span>
        </span>
      </label>

      {sendEmail && (
        <div>
          <label
            htmlFor="cancel-booking-reason"
            className="mb-1 block text-[12px] font-semibold text-[#374151]"
          >
            Reason for cancellation
          </label>
          <select
            id="cancel-booking-reason"
            required
            disabled={isDeleting}
            value={selectedReason}
            onChange={(e) => setSelectedReason(e.target.value)}
            className={`box-border w-full rounded-lg border border-[#d1d5db] bg-white px-3 py-2 text-[13px] text-[#111827] ${FOCUS_RING}`}
          >
            {CANCELLATION_REASONS.map((reason) => (
              <option key={reason} value={reason}>
                {reason}
              </option>
            ))}
            <option value="__other__">Other (Please specify)</option>
          </select>

          {selectedReason === "__other__" && (
            <textarea
              rows={3}
              maxLength={1000}
              required
              disabled={isDeleting}
              value={customReason}
              onChange={(e) => setCustomReason(e.target.value)}
              placeholder="Please specify the reason for cancellation"
              autoFocus
              className={`mt-2 box-border w-full resize-none rounded-lg border border-[#d1d5db] px-3 py-2 text-[13px] text-[#111827] placeholder:text-[#9ca3af] ${FOCUS_RING}`}
            />
          )}
        </div>
      )}

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          disabled={isDeleting}
          onClick={() => setConfirming(false)}
          className={`cursor-pointer rounded-lg border border-[#d1d5db] bg-white px-3.5 py-2 text-[12px] font-semibold text-[#374151] transition-colors hover:bg-[#f3f4f6] disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING}`}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isDeleting || isCustomInvalid}
          className={`cursor-pointer rounded-lg border-0 bg-[#dc2626] px-4 py-2 text-[12px] font-bold text-white transition-colors hover:bg-[#b91c1c] disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING}`}
        >
          {isDeleting
            ? sendEmail
              ? "Sending…"
              : "Cancelling…"
            : "Yes, Cancel Booking"}
        </button>
      </div>
    </form>
  );
}