import { useState } from "react";
import { CARD, FOCUS_RING } from "./Styles";

export default function DangerZoneCard({ title, description, onDelete }) {
  const [confirming, setConfirming] = useState(false);

  return (
    <section
      className={`${CARD} flex flex-wrap items-center justify-between gap-4 px-5 py-4`}
    >
      <div>
        <h3 className="m-0 text-[13px] font-bold text-[#111]">{title}</h3>
        <p className="mt-0.5 mb-0 text-[12px] text-[#4b5563]">{description}</p>
      </div>

      {confirming ? (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className={`cursor-pointer rounded-lg border-0 bg-[#f3f4f6] px-4 py-2 text-[12px] font-bold text-[#374151] hover:bg-[#e5e7eb] ${FOCUS_RING}`}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onDelete}
            className={`cursor-pointer rounded-lg border-0 bg-[#b91c1c] px-4 py-2 text-[12px] font-bold text-white uppercase hover:bg-[#991b1b] ${FOCUS_RING}`}
          >
            Confirm Delete
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className={`cursor-pointer rounded-lg border-0 bg-[#d40000] px-6 py-2.5 text-[12px] font-bold text-white uppercase transition-colors hover:bg-[#b30000] ${FOCUS_RING}`}
        >
          DELETE
        </button>
      )}
    </section>
  );
}