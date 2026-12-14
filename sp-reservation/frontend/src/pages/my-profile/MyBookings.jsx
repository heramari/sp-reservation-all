import { useState } from "react";
import { ChevronIcon } from "./Icons";
import { CARD_SHADOW, FOCUS_RING, TD, TH } from "./Styles";
import { formatDate, formatTime } from "./Utils";

export default function MyBookings({ bookings }) {
  const [bookingsOpen, setBookingsOpen] = useState(false);

  return (
    <section
      className={`rounded-[10px] border border-[#e5e7eb] bg-white ${CARD_SHADOW}`}
    >
      <button
        type="button"
        className={
          "flex w-full cursor-pointer items-center gap-3 border-0 bg-transparent px-4.5 py-3.5 text-left text-[15px] font-bold text-black " +
          FOCUS_RING
        }
        onClick={() => setBookingsOpen((open) => !open)}
        aria-expanded={bookingsOpen}
      >
        <span
          className={
            "inline-flex transition-transform duration-200 ease-[ease] motion-reduce:transition-none" +
            (bookingsOpen ? " rotate-180" : "")
          }
        >
          <ChevronIcon />
        </span>
        My Bookings
      </button>

      {bookingsOpen &&
        (bookings.length === 0 ? (
          <p className="m-0 px-4.5 pt-1 pb-4 text-[12px] text-[#6b7280]">
            You have no bookings yet.
          </p>
        ) : (
          <div className="overflow-x-auto px-4.5 pt-0 pb-3">
            <table className="w-full border-collapse text-[12px] text-[#1f2937]">
              <thead>
                <tr>
                  <th scope="col" className={TH}>Date</th>
                  <th scope="col" className={TH}>Time</th>
                  <th scope="col" className={TH}>Room</th>
                  <th scope="col" className={TH}>Equipment Reserved</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.reservationId}>
                    <td className={TD + " font-semibold whitespace-nowrap"}>
                      {formatDate(b.startDateTime)}
                    </td>
                    <td className={TD}>
                      {formatTime(b.startDateTime)} - {formatTime(b.endDateTime)}
                    </td>
                    <td className={TD}>{b.roomName}</td>
                    <td className={TD}>
                      {b.equipment.length > 0
                        ? b.equipment
                            .map((eq) => `${eq.equipmentName} (×${eq.quantity})`)
                            .join(", ")
                        : "None"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
    </section>
  );
}