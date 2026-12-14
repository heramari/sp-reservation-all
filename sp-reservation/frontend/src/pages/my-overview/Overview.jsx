import { useState } from "react";
import OverviewHeader from "../page-headers/OverviewHeader";
import SearchCard from "./SearchCard";
import StatCard from "./StatCard";
import BookingsCard from "./BookingsCard";
import Highlights from "./Highlights";
import { CalendarIcon, UserCheckIcon, ClockIcon, ArrowIcon } from "./Icons";
import { DAYS, RANGES, PLACEHOLDER_STATS, PLACEHOLDER_BOOKINGS } from "./Data";
import { FOCUS_RING } from "./Styles";

// Admin only. Hide the tab and guard the route for non-admins, and have your
// Python API check the caller is an admin before it returns this data.
export default function Overview({
  stats = PLACEHOLDER_STATS,
  bookings = PLACEHOLDER_BOOKINGS,
  onSearch = (query, scope) => console.log("Search:", query, "in", scope),
  onRangeChange = (rangeId) => console.log("Range:", rangeId),
  onReviewPending = () => console.log("Review pending approvals"),
}) {
  const [range, setRange] = useState(RANGES[0].id);

  const handleRange = (rangeId) => {
    setRange(rangeId);
    onRangeChange(rangeId);
  };

  // Always seven numbers, Monday to Sunday
  const data = bookings[range] ?? [];
  const values = DAYS.map((_, i) => data[i] ?? 0);

  return (
    <div className="flex flex-col gap-4.5">
      <OverviewHeader />

      <SearchCard onSearch={onSearch} />

      {/* Stats */}
      <div className="grid grid-cols-[repeat(3,1fr)] gap-4.5 max-[760px]:grid-cols-1">
        <StatCard label="Total Reservations" value={stats.totalReservations} icon={<CalendarIcon />} tone="green" />
        <StatCard label="Approved Users" value={stats.approvedUsers} icon={<UserCheckIcon />} tone="green" />
        <StatCard
          label="Pending Users"
          value={stats.pendingUsers}
          icon={<ClockIcon />}
          tone="amber"
          action={
            stats.pendingUsers > 0 && (
              <button
                type="button"
                className={
                  "inline-flex cursor-pointer items-center gap-1.25 rounded-[999px] border-0 bg-[#fff4d6] px-3 py-1.25 text-[11px] font-semibold text-[#7a4b00] transition-[background-color] duration-150 ease-[ease] hover:bg-[#fde7a8] motion-reduce:transition-none " +
                  FOCUS_RING
                }
                onClick={onReviewPending}
              >
                Review
                <ArrowIcon />
              </button>
            )
          }
        />
      </div>

      {/* Weekly bookings + highlights */}
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-4.5 max-[900px]:grid-cols-1">
        <BookingsCard values={values} range={range} onRangeChange={handleRange} />
        <Highlights values={values} />
      </div>
    </div>
  );
}
