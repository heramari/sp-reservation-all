// BookingDetailsModal.jsx
import { useEffect, useState } from "react";
import { FOCUS_RING } from "./Styles";
import { formatFullDate, formatTime } from "./Utils";

const CANCELLATION_REASONS = [
  "Room or equipment is unavailable",
  "Schedule conflict with an urgent lab activity",
  "Duplicate or invalid booking details",
  "Booking policy violation",
];

export default function BookingDetailsModal({
  booking,
  isMine,
  isAdmin = false,
  onDelete,
  onClose,
}) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [sendEmailNotification, setSendEmailNotification] = useState(true);
  const [selectedReason, setSelectedReason] = useState(CANCELLATION_REASONS[0]);
  const [customReason, setCustomReason] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!booking) return;

    setConfirmingDelete(false);
    setSendEmailNotification(true);
    setSelectedReason(CANCELLATION_REASONS[0]);
    setCustomReason("");
    setIsDeleting(false);

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !isDeleting) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [booking, onClose, isDeleting]);

  if (!booking) return null;

  const canDelete = Boolean(onDelete) && (isMine || isAdmin);
  const requiresReason = isAdmin && !isMine && sendEmailNotification;
  const isCustomInvalid =
    requiresReason && selectedReason === "__other__" && !customReason.trim();

  const props = booking.extendedProps || {};
  const equipmentList = Array.isArray(props.equipment)
    ? props.equipment.join(", ")
    : props.equipment;

  const rawPurpose =
    props.purpose ?? props.bookingPurpose ?? booking.purpose ?? "";
  const purposeText =
    typeof rawPurpose === "string"
      ? rawPurpose.trim()
      : String(rawPurpose).trim();

  const handleConfirmDelete = async (e) => {
    e?.preventDefault();
    if (!onDelete || isDeleting) return;

    let finalReason = "";
    if (requiresReason) {
      finalReason =
        selectedReason === "__other__" ? customReason.trim() : selectedReason;
      if (!finalReason) return;
    }

    setIsDeleting(true);
    try {
      await onDelete(booking, finalReason, sendEmailNotification);
      onClose();
    } catch {
      setIsDeleting(false);
      setConfirmingDelete(false);
    }
  };

  const detailRows = [
    { label: "Booked By", value: props.ownerName || "Unknown User" },
    props.email && { label: "Email", value: props.email },
    {
      label: "Date",
      value: booking.start ? formatFullDate(booking.start) : "—",
    },
    {
      label: "Time",
      value:
        booking.start && booking.end
          ? `${formatTime(booking.start)} – ${formatTime(booking.end)}`
          : "—",
    },
    props.room && { label: "Room", value: props.room },
    (props.activity || booking.title) && {
      label: "Lab Activity",
      value: props.activity || booking.title,
    },
    equipmentList && { label: "Equipment", value: equipmentList },
    {
      label: "Purpose",
      value: purposeText ? (
        <span className="whitespace-pre-wrap font-normal">{purposeText}</span>
      ) : (
        <span className="font-normal text-[#9ca3af]">No details added</span>
      ),
    },
  ].filter(Boolean);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={() => !isDeleting && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[1px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white shadow-xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#e5e7eb] bg-[#f9fafb] px-5 py-4">
          <div>
            <span
              className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                isMine
                  ? "bg-[#fef3c7] text-[#92400e]"
                  : "bg-[#dcfce7] text-[#15803d]"
              }`}
            >
              {isMine ? "My Booking" : "Reserved Slot"}
            </span>
            <h4
              id="booking-modal-title"
              className="mt-1.5 mb-0 text-[16px] font-bold text-[#111]"
            >
              Booking Details
            </h4>
          </div>

          <button
            type="button"
            disabled={isDeleting}
            onClick={onClose}
            aria-label="Close booking details"
            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#e5e7eb] bg-white text-[16px] font-bold text-[#4b5563] hover:bg-[#f3f4f6] disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS_RING}`}
          >
            ×
          </button>
        </div>

        {/* Body */}
        <dl className="m-0 divide-y divide-[#f1f5f9] px-5 py-2">
          {detailRows.map(({ label, value }) => (
            <div
              key={label}
              className="grid grid-cols-[120px_1fr] items-baseline gap-3 py-2.5 text-[13px]"
            >
              <dt className="font-semibold text-[#6b7280]">{label}</dt>
              <dd className="m-0 wrap-break-word font-medium text-[#111]">
                {value}
              </dd>
            </div>
          ))}

          {props.status && (
            <div className="grid grid-cols-[120px_1fr] items-center gap-3 py-2.5 text-[13px]">
              <dt className="font-semibold text-[#6b7280]">Status</dt>
              <dd className="m-0">
                <span className="inline-block rounded-full bg-[#f0fdf4] px-2.5 py-0.5 text-[11px] font-bold capitalize text-[#00a651]">
                  {props.status}
                </span>
              </dd>
            </div>
          )}
        </dl>

        {/* Footer (shown only when user has permission to delete) */}
        {canDelete && (
          <div className="border-t border-[#e5e7eb] bg-[#f9fafb] px-5 py-3">
            {confirmingDelete ? (
              isAdmin && !isMine ? (
                <form
                  onSubmit={handleConfirmDelete}
                  className="flex flex-col gap-2.5"
                >
                  <label className="flex cursor-pointer items-center gap-2 text-[12px] font-normal text-[#6b7280]">
                    <input
                      type="checkbox"
                      checked={sendEmailNotification}
                      disabled={isDeleting}
                      onChange={(e) => setSendEmailNotification(e.target.checked)}
                      className={`h-4 w-4 cursor-pointer rounded border-[#d1d5db] accent-[#dc2626] ${FOCUS_RING}`}
                    />
                    <span>
                      Send email notification to{" "}
                      <span className="font-semibold text-[#374151]">
                        {props.ownerName || "the user"}
                      </span>
                    </span>
                  </label>

                  {sendEmailNotification && (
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
                      onClick={() => setConfirmingDelete(false)}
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
                        ? sendEmailNotification
                          ? "Sending…"
                          : "Cancelling…"
                        : "Yes, Cancel Booking"}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="m-0 text-[12px] font-semibold text-[#991b1b]">
                    Delete this booking?
                  </p>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => setConfirmingDelete(false)}
                      className={`cursor-pointer rounded-lg border border-[#d1d5db] bg-white px-3.5 py-2 text-[12px] font-semibold text-[#374151] transition-colors hover:bg-[#f3f4f6] disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING}`}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={handleConfirmDelete}
                      className={`cursor-pointer rounded-lg border-0 bg-[#dc2626] px-4 py-2 text-[12px] font-bold text-white transition-colors hover:bg-[#b91c1c] disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING}`}
                    >
                      {isDeleting ? "Deleting…" : "Yes, Delete"}
                    </button>
                  </div>
                </div>
              )
            ) : (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  className={`cursor-pointer rounded-lg border-0 bg-[#dc2626] px-4 py-2 text-[12px] font-bold text-white transition-colors hover:bg-[#b91c1c] ${FOCUS_RING}`}
                >
                  Delete Booking
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}