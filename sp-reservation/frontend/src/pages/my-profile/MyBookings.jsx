// MyBookings.jsx
import { useState } from "react";
import { CARD_SHADOW, FOCUS_RING } from "./Styles";

function formatDate(isoString) {
  if (!isoString) return "—";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return String(isoString);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatClock(isoString) {
  if (!isoString) return "";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return String(isoString);
  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function formatTimeRange(start, end) {
  const s = formatClock(start);
  const e = formatClock(end);
  if (s && e) return `${s} – ${e}`;
  return s || e || "—";
}

export default function MyBookings({
  bookings = [],
  title = "My Bookings",
  emptyMessage = "You have no bookings yet.",
}) {
  const [open, setOpen] = useState(true);

  return (
    <section
      className={`overflow-hidden rounded-xl border border-[#e5e7eb] bg-white ${CARD_SHADOW}`}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={
          "flex w-full cursor-pointer items-center gap-2.5 border-0 bg-transparent px-6 py-4 text-left text-[15px] font-bold text-[#111] transition-colors hover:bg-[#f9fafb] " +
          FOCUS_RING
        }
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={`transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
        <span>{title}</span>
      </button>

      {open && (
        <div className="border-t border-[#f1f5f9] px-6 pb-5 pt-2">
          {bookings.length === 0 ? (
            <p className="m-0 py-3 text-[12px] text-[#6b7280]">
              {emptyMessage}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#e5e7eb] text-[12px] font-medium text-[#6b7280]">
                    <th className="py-3 pr-4 font-medium">Date</th>
                    <th className="py-3 pr-4 font-medium">Time</th>
                    <th className="py-3 pr-4 font-medium">Room</th>
                    <th className="py-3 font-medium">Equipment Reserved</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#edf1ef]">
                  {bookings.map((booking, idx) => (
                    <tr
                      key={booking.id ?? idx}
                      className="text-[#1f2937]"
                    >
                      <td className="whitespace-nowrap py-3.5 pr-4 font-semibold text-[#111]">
                        {formatDate(booking.start)}
                      </td>
                      <td className="whitespace-nowrap py-3.5 pr-4">
                        {formatTimeRange(booking.start, booking.end)}
                      </td>
                      <td className="whitespace-nowrap py-3.5 pr-4">
                        {booking.extendedProps?.room || "—"}
                      </td>
                      <td className="py-3.5">
                        {booking.extendedProps?.equipment || "None"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}