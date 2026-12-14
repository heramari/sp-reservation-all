import { useMemo, useState } from "react";
import ChevronIcon from "./ChevronIcon";
import { formatDate, formatTime } from "./Utils";
import { CARD, FOCUS_RING } from "./Styles";

const TH = "py-2 pr-3 pl-0 text-left text-[11px] font-semibold text-[#6b7280]";
const TD = "border-t border-[#f1f5f9] py-2.5 pr-3 pl-0 align-top";

export default function BookingsList({ events }) {
  const [bookingsOpen, setBookingsOpen] = useState(false);

  const sortedBookings = useMemo(
    () => [...events].sort((a, b) => a.start - b.start),
    [events]
  );

  return (
    <section className={CARD}>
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
          <ChevronIcon direction="down" />
        </span>
        All Bookings
      </button>

      {bookingsOpen &&
        (sortedBookings.length === 0 ? (
          <p className="m-0 px-4.5 pt-1 pb-4 text-[12px] text-[#6b7280]">
            No bookings yet.
          </p>
        ) : (
          <div className="overflow-x-auto px-4.5 pt-0 pb-3">
            <table className="w-full border-collapse text-[12px] text-[#1f2937]">
              <thead>
                <tr>
                  <th scope="col" className={TH}>Date</th>
                  <th scope="col" className={TH}>Time</th>
                  <th scope="col" className={TH}>Name</th>
                  <th scope="col" className={TH}>Room</th>
                  <th scope="col" className={TH}>Equipment Reserved</th>
                </tr>
              </thead>
              <tbody>
                {sortedBookings.map((e) => (
                  <tr key={e.id}>
                    <td className={TD + " font-semibold whitespace-nowrap"}>
                      {formatDate(e.start)}
                    </td>
                    <td className={TD + " whitespace-nowrap"}>
                      {formatTime(e.start)} - {formatTime(e.end)}
                    </td>
                    <td className={TD}>{e.extendedProps.ownerName}</td>
                    <td className={TD}>{e.extendedProps.room}</td>
                    <td className={TD}>
                      {e.extendedProps.equipment || "None"}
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