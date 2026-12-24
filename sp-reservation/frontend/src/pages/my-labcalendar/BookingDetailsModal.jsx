// BookingDetailsModal.jsx
import { useEffect, useState } from "react";
import BookingDeleteFooter from "./BookingDeleteFooter";
import { FOCUS_RING } from "./Styles";
import { buildBookingDetailRows } from "./Utils";

export default function BookingDetailsModal({
  booking,
  isMine,
  isAdmin = false,
  onDelete,
  onClose,
}) {
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setIsDeleting(false);
  }, [booking]);

  useEffect(() => {
    if (!booking) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !isDeleting) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [booking, onClose, isDeleting]);

  if (!booking) return null;

  const props = booking.extendedProps || {};
  const canDelete = Boolean(onDelete) && (isMine || isAdmin);
  const detailRows = buildBookingDetailRows(booking);

  const handleDelete = async (reason, sendEmail) => {
    setIsDeleting(true);
    try {
      await onDelete(booking, reason, sendEmail);
      onClose();
      return true;
    } catch {
      setIsDeleting(false);
      return false;
    }
  };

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

        {/* Footer */}
        {canDelete && (
          <div className="border-t border-[#e5e7eb] bg-[#f9fafb] px-5 py-3">
            <BookingDeleteFooter
              booking={booking}
              isMine={isMine}
              isAdmin={isAdmin}
              isDeleting={isDeleting}
              onConfirm={handleDelete}
            />
          </div>
        )}
      </div>
    </div>
  );
}