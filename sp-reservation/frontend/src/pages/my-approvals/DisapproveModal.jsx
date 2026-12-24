// DisapproveModal.jsx
import { useEffect, useState } from "react";
import { DISAPPROVAL_REASONS, getFullName } from "./Utils";

export default function DisapproveModal({ target, onClose, onConfirm }) {
  const [selectedReason, setSelectedReason] = useState(DISAPPROVAL_REASONS[0]);
  const [customReason, setCustomReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!target) return;
    setSelectedReason(DISAPPROVAL_REASONS[0]);
    setCustomReason("");
    setSubmitting(false);
  }, [target]);

  if (!target) return null;

  const isCustomInvalid =
    selectedReason === "__other__" && !customReason.trim();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const finalReason =
      selectedReason === "__other__" ? customReason.trim() : selectedReason;
    if (!finalReason || submitting) return;

    setSubmitting(true);
    const ok = await onConfirm(target, finalReason);
    setSubmitting(false);
    if (ok) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="disapprove-modal-title"
      onClick={() => !submitting && onClose()}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-xl"
      >
        <h2
          id="disapprove-modal-title"
          className="m-0 text-[16px] font-bold text-[#111827]"
        >
          Disapprove Registration
        </h2>
        <p className="mt-1.5 mb-4 text-[13px] text-[#4b5563]">
          <strong>{getFullName(target)}</strong> ({target.email}) will receive
          an email with your decision.
        </p>

        <label
          htmlFor="disapprove-reason-select"
          className="mb-1.5 block text-[12px] font-semibold text-[#374151]"
        >
          Reason for disapproval
        </label>
        <select
          id="disapprove-reason-select"
          required
          disabled={submitting}
          value={selectedReason}
          onChange={(e) => setSelectedReason(e.target.value)}
          className="box-border w-full rounded-lg border border-[#d1d5db] bg-white px-3 py-2 text-[13px] text-[#111827] focus:border-[#00873f] focus:ring-2 focus:ring-[#00873f]/20 focus:outline-none"
        >
          {DISAPPROVAL_REASONS.map((reason) => (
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
            disabled={submitting}
            value={customReason}
            onChange={(e) => setCustomReason(e.target.value)}
            placeholder="Please provide a reason for disapproval"
            autoFocus
            className="mt-2.5 box-border w-full resize-none rounded-lg border border-[#d1d5db] px-3 py-2 text-[13px] text-[#111827] placeholder:text-[#9ca3af] focus:border-[#00873f] focus:ring-2 focus:ring-[#00873f]/20 focus:outline-none"
          />
        )}

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="cursor-pointer rounded-lg border border-[#d1d5db] bg-white px-4 py-2 text-[13px] font-medium text-[#374151] transition-colors hover:bg-[#f9fafb] disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || isCustomInvalid}
            className="cursor-pointer rounded-lg border-0 bg-[#dc2626] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#b91c1c] disabled:opacity-60"
          >
            {submitting ? "Sending..." : "Confirm Disapprove"}
          </button>
        </div>
      </form>
    </div>
  );
}