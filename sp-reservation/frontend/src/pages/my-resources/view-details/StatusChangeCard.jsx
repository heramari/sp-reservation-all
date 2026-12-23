// StatusChangeCard.jsx
import { useId, useState } from "react";
import { CARD, FOCUS_RING, SELECT, SELECT_ARROW } from "./Styles";

const STATUS_LABELS = {
  available: "Available",
  maintenance: "Maintenance",
  unavailable: "Unavailable",
};

export default function StatusChangeCard({
  resourceName,
  resourceNoun = "resource", // "equipment" | "room"
  status = "available",
  isAdmin,
  onStatusChange,
}) {
  const id = useId();
  const notifyId = useId();
  const [draft, setDraft] = useState(null); // picked but not yet applied
  const [confirming, setConfirming] = useState(false);
  const [notifyUsers, setNotifyUsers] = useState(true);

  if (!isAdmin) return null;

  const selected = draft ?? status;
  const hasChange = selected !== status;
  const affectsBookings = selected !== "available";

  const handleCancel = () => {
    setDraft(null);
    setConfirming(false);
    setNotifyUsers(true);
  };

  const handleConfirm = () => {
    onStatusChange(selected, affectsBookings ? notifyUsers : false);
    handleCancel();
  };

  const impactDescription =
    resourceNoun === "equipment"
      ? `Setting the status to Maintenance or Unavailable will remove ${resourceName} from existing bookings.`
      : `Setting the status to Maintenance or Unavailable will cancel affected bookings associated with ${resourceName}.`;

  const confirmImpact =
    resourceNoun === "equipment"
      ? ` ${resourceName} will be removed from existing bookings.`
      : " Affected bookings will be cancelled.";

  return (
    <section className={`${CARD} px-5 py-4`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="m-0 text-[13px] font-bold text-[#111]">
            <label htmlFor={id}>Set status</label>
          </h3>
          <p className="mt-0.5 mb-0 text-[12px] text-[#4b5563]">
            {impactDescription}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            id={id}
            className={`${SELECT} min-w-44 font-medium`}
            style={SELECT_ARROW}
            value={selected}
            disabled={confirming}
            onChange={(event) => setDraft(event.target.value)}
          >
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          {!confirming && (
            <button
              type="button"
              disabled={!hasChange}
              onClick={() => setConfirming(true)}
              className={`cursor-pointer rounded-lg border-0 bg-[#00b95c] px-5 py-2.5 text-[12px] font-bold text-white transition-colors hover:bg-[#00a651] disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS_RING}`}
            >
              Update status
            </button>
          )}
        </div>
      </div>

      {confirming && (
        <div
          className={`mt-4 flex flex-col gap-3 rounded-lg px-4 py-3 ${
            affectsBookings ? "bg-[#f3f4f6]" : "bg-[#f0fdf4]"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p role="alert" className="m-0 text-[12px] font-semibold text-[#111]">
              Change {resourceName} to {STATUS_LABELS[selected]}?
              {affectsBookings && confirmImpact}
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
                className={`cursor-pointer rounded-lg border-0 px-4 py-2 text-[12px] font-bold text-white ${
                  affectsBookings
                    ? "bg-[#b91c1c] hover:bg-[#991b1b]"
                    : "bg-[#00b95c] hover:bg-[#00a651]"
                } ${FOCUS_RING}`}
              >
                CONFIRM CHANGE
              </button>
            </div>
          </div>

          {affectsBookings && (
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
          )}
        </div>
      )}
    </section>
  );
}