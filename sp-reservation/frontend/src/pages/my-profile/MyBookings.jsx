// MyBookings.jsx
import { useState } from "react";
import { CARD_SHADOW, FOCUS_RING } from "./Styles";

export default function MyBookings({
  bookings = [],
  title = "My Bookings",
  emptyMessage = "You have no bookings yet.",
}) {
  const [open, setOpen] = useState(false);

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
        <div className="border-t border-[#f1f5f9] px-6 py-4">
          {bookings.length === 0 ? (
            <p className="m-0 text-[12px] text-[#6b7280]">{emptyMessage}</p>
          ) : (
            <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
              {bookings.map((booking, idx) => (
                <li
                  key={booking.bookingId ?? booking.id ?? idx}
                  className="rounded-lg border border-[#e5e7eb] bg-[#f9fafb] px-4 py-3 text-[13px] text-[#1f2937]"
                >
                  <div className="font-semibold">
                    {booking.title || booking.resourceName || "Reservation"}
                  </div>
                  {(booking.date || booking.startTime) && (
                    <div className="mt-0.5 text-[11px] text-[#6b7280]">
                      {[booking.date, booking.startTime, booking.endTime]
                        .filter(Boolean)
                        .join(" • ")}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}