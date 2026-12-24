// PurposeField.jsx
import { FOCUS_RING } from "../Styles";

export default function PurposeField({ purpose, onPurposeChange }) {
  return (
    <div className="mb-2 flex flex-col gap-1.5">
      <label
        htmlFor="booking-purpose"
        className="text-[12px] font-semibold text-[#1f2937]"
      >
        Purpose
      </label>
      <textarea
        id="booking-purpose"
        rows={4}
        value={purpose}
        onChange={(e) => onPurposeChange(e.target.value)}
        placeholder="Optional details. Please specify if time extension is needed."
        className={
          "box-border w-full resize-y rounded-lg border border-[#e5e7eb] bg-white p-3 text-[13px] text-[#1f2937] placeholder:text-[#9ca3af] " +
          FOCUS_RING
        }
      />
    </div>
  );
}