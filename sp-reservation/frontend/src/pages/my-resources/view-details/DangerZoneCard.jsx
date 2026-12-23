// DangerZoneCard.jsx
import { useId, useState } from "react";
import { CARD, FOCUS_RING } from "./Styles";

export default function DangerZoneCard({ title, description, onDelete }) {
  const notifyId = useId();
  const [confirming, setConfirming] = useState(false);
  const [notifyUsers, setNotifyUsers] = useState(true);

  const handleCancel = () => {
    setConfirming(false);
    setNotifyUsers(true);
  };

  const handleConfirm = () => {
    onDelete(notifyUsers);
    handleCancel();
  };

  return (
    <section className={`${CARD} px-5 py-4`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="m-0 text-[13px] font-bold text-[#111]">{title}</h3>
          <p className="mt-0.5 mb-0 text-[12px] text-[#4b5563]">{description}</p>
        </div>

        {!confirming && (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className={`cursor-pointer rounded-lg border-0 bg-[#d40000] px-6 py-2.5 text-[12px] font-bold text-white uppercase transition-colors hover:bg-[#b30000] ${FOCUS_RING}`}
          >
            DELETE
          </button>
        )}
      </div>

      {confirming && (
        <div className="mt-4 flex flex-col gap-3 rounded-lg bg-[#f3f4f6] px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p role="alert" className="m-0 text-[12px] font-semibold text-[#111]">
              Are you sure you want to delete this?{" "}
              {notifyUsers
                ? "Affected users will be emailed."
                : "Affected users will not be emailed."}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCancel}
                className={`cursor-pointer rounded-lg border border-[#d1d5db] bg-white px-4 py-2 text-[12px] font-bold text-[#374151] hover:bg-[#e5e7eb] ${FOCUS_RING}`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className={`cursor-pointer rounded-lg border-0 bg-[#b91c1c] px-4 py-2 text-[12px] font-bold text-white uppercase hover:bg-[#991b1b] ${FOCUS_RING}`}
              >
                Confirm Delete
              </button>
            </div>
          </div>

          <label
            htmlFor={notifyId}
            className="flex w-fit cursor-pointer items-center gap-2 text-[12px] font-medium text-[#374151]"
          >
            <input
              id={notifyId}
              type="checkbox"
              checked={notifyUsers}
              onChange={(e) => setNotifyUsers(e.target.checked)}
              className="h-4 w-4 cursor-pointer rounded border-[#d1d5db] accent-[#00b95c]"
            />
            Send email notification to affected users
          </label>
        </div>
      )}
    </section>
  );
}