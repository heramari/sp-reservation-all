// BookingsCard.jsx
import BookingsChart from "./BookingsChart";
import { RANGES } from "./Utils";
import { CARD, FOCUS_RING } from "./Styles";

// Dropdown arrow for the range select (an inline style because the image is a data URI)
const SELECT_ARROW = {
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%230b6b36' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E\")",
};

// The chart card. The page owns `range` (it decides which numbers to show);
// this card just shows the dropdown and calls onRangeChange(rangeId).
export default function BookingsCard({ values, range, onRangeChange, className = "" }) {
  return (
    <section className={`${CARD} flex h-full flex-col p-5.5 ${className}`}>
      <div className="mb-2.5 flex items-start justify-between gap-3">
        <div>
          <h2 className="m-0 text-[16px] font-bold text-[#0b6b36]">Weekly Bookings</h2>
          <p className="mt-0.5 text-[12px] text-[#6b7280]">Bookings per day. Hover a day to see its count.</p>
        </div>

        <select
          className={
            "cursor-pointer appearance-none rounded-[999px] border-0 bg-[#e8f8ef] bg-no-repeat bg-position-[right_12px_center] py-1.75 pr-8 pl-3.5 text-[12px] font-semibold text-[#0b6b36] " +
            FOCUS_RING
          }
          style={SELECT_ARROW}
          value={range}
          onChange={(e) => onRangeChange(e.target.value)}
          aria-label="Time range"
        >
          {RANGES.map(({ id, label }) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-1 flex-col justify-center">
        <BookingsChart values={values} />
      </div>
    </section>
  );
}