// Overview.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import OverviewHeader from "../page-headers/OverviewHeader";
import SearchCard from "./SearchCard";
import StatCard from "./StatCard";
import BookingsCard from "./BookingsCard";
import Highlights from "./Highlights";
import { CalendarIcon, UserCheckIcon, ClockIcon, ArrowIcon } from "./Icons";
import { DAYS, RANGES } from "./Data";
import { FOCUS_RING } from "./Styles";
import api, { getErrorMessage } from "../../api/client";

const EMPTY_STATS = {
  totalReservations: 0,
  approvedUsers: 0,
  pendingUsers: 0,
};

// Admin only. Route and API endpoint are both guarded for admins.
export default function Overview({ onRangeChange, onReviewPending }) {
  const navigate = useNavigate();
  const [range, setRange] = useState(RANGES[0].id);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [bookings, setBookings] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search state
  const [searchResults, setSearchResults] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchedQuery, setSearchedQuery] = useState("");

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const { data } = await api.get("/overview");
        if (!ignore) {
          setStats(data?.stats ?? EMPTY_STATS);
          setBookings(data?.bookings ?? {});
        }
      } catch (err) {
        if (!ignore) {
          setError(getErrorMessage(err, "Failed to load overview data."));
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => {
      ignore = true;
    };
  }, []);

  const handleSearch = async (query, scope) => {
    setSearchLoading(true);
    setSearchedQuery(query);
    setError("");
    try {
      const { data } = await api.get("/overview/search", {
        params: { q: query, scope },
      });
      setSearchResults(data);
    } catch (err) {
      setError(getErrorMessage(err, "Search failed."));
    } finally {
      setSearchLoading(false);
    }
  };

  const handleClearSearch = () => {
    setSearchResults(null);
    setSearchedQuery("");
  };

  const handleSelectResult = (path, item) => {
    navigate(path, { state: { selectedId: item.id, selectedType: item.type } });
  };

  const handleRange = (rangeId) => {
    setRange(rangeId);
    onRangeChange?.(rangeId);
  };

  const handleReviewPending = () => {
    if (onReviewPending) {
      onReviewPending();
    } else {
      navigate("/approvals");
    }
  };

  // Always seven numbers, Monday to Sunday
  const data = bookings[range] ?? [];
  const values = DAYS.map((_, i) => data[i] ?? 0);

  return (
    <div className="flex flex-col gap-4.5">
      <OverviewHeader />

      {error && (
        <p
          role="alert"
          className="m-0 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
        >
          {error}
        </p>
      )}

      <SearchCard
        onSearch={handleSearch}
        results={searchResults}
        loading={searchLoading}
        searchedQuery={searchedQuery}
        onClear={handleClearSearch}
        onSelectResult={handleSelectResult}
      />

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4.5 max-[760px]:grid-cols-1">
        <StatCard
          label="Total Reservations"
          value={loading ? "—" : stats.totalReservations}
          icon={<CalendarIcon />}
          tone="green"
        />
        <StatCard
          label="Approved Users"
          value={loading ? "—" : stats.approvedUsers}
          icon={<UserCheckIcon />}
          tone="green"
        />
        <StatCard
          label="Pending Users"
          value={loading ? "—" : stats.pendingUsers}
          icon={<ClockIcon />}
          tone="amber"
          action={
            !loading &&
            stats.pendingUsers > 0 && (
              <button
                type="button"
                className={
                  "inline-flex cursor-pointer items-center gap-1.25 rounded-[999px] border-0 bg-[#fff4d6] px-3 py-1.25 text-[11px] font-semibold text-[#7a4b00] transition-[background-color] duration-150 ease-[ease] hover:bg-[#fde7a8] motion-reduce:transition-none " +
                  FOCUS_RING
                }
                onClick={handleReviewPending}
              >
                Review
                <ArrowIcon />
              </button>
            )
          }
        />
      </div>

      {/* Weekly bookings + highlights */}
      <div className="grid grid-cols-3 items-stretch gap-4.5 max-[900px]:grid-cols-1">
        <div className="col-span-2 flex min-w-0 flex-col max-[900px]:col-span-1">
          <BookingsCard
            className="h-full"
            values={values}
            range={range}
            onRangeChange={handleRange}
          />
        </div>
        <div className="flex min-w-0 flex-col">
          <Highlights className="h-full" values={values} />
        </div>
      </div>
    </div>
  );
}