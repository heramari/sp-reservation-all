import { FOCUS_RING } from "./Styles";

const TABS = [
  { id: "pending", label: "Pending" },
  { id: "approved", label: "Approved" },
  { id: "disapproved", label: "Disapproved" },
];

function SearchIcon({ className }) {
  return (
    <svg className={className} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

export default function ApprovalsFilterBar({
  query,
  onQueryChange,
  activeTab,
  onTabChange,
  pendingCount,
}) {
  return (
    <>
      <div className="relative mb-4.5 max-w-95 text-[#6b7280]">
        <input
          type="search"
          className={
            "box-border w-full rounded-[999px] border border-[#e5e7eb] bg-white py-2.5 pr-10 pl-4 text-[13px] text-[#1f2937] placeholder:text-[#9ca3af] [&::-webkit-search-cancel-button]:hidden " +
            FOCUS_RING
          }
          placeholder="Search registrations"
          aria-label="Search registrations"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
        />
        <SearchIcon className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2" />
      </div>

      <div
        className="flex gap-7 border-b border-[#e5e7eb]"
        role="tablist"
        aria-label="Filter registrations by status"
      >
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            className={
              "-mb-px inline-flex cursor-pointer items-center gap-2 border-b-2 bg-transparent px-0.5 py-2 text-[13px] transition-[color,border-color] duration-150 ease-[ease] hover:text-[#1f2937] motion-reduce:transition-none " +
              FOCUS_RING +
              (activeTab === id
                ? " border-[#00b95c] font-semibold text-black"
                : " border-transparent text-[#6b7280]")
            }
            onClick={() => onTabChange(id)}
          >
            {label}
            {id === "pending" && pendingCount > 0 && (
              <span
                className="min-w-4.5 rounded-[999px] bg-[#fff4d6] px-1.5 py-px text-center text-[11px] leading-normal font-bold text-[#7a4b00]"
                aria-label={`${pendingCount} waiting`}
              >
                {pendingCount}
              </span>
            )}
          </button>
        ))}
      </div>
    </>
  );
}