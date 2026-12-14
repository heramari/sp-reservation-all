import { SearchIcon } from "./Icons";
import { FOCUS_RING } from "./Styles";

const TABS = [
  { id: "all", label: "All" },
  { id: "user", label: "User" },
  { id: "faculty", label: "Faculty" },
  { id: "admin", label: "Admin" },
];

export default function UsersFilterBar({
  query,
  onQueryChange,
  activeTab,
  onTabChange,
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
          placeholder="Search users"
          aria-label="Search users"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
        />
        <SearchIcon className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2" />
      </div>

      <div
        className="flex gap-7 border-b border-[#e5e7eb]"
        role="tablist"
        aria-label="Filter users by role"
      >
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            className={
              "-mb-px cursor-pointer border-b-2 bg-transparent px-0.5 py-2 text-[13px] transition-[color,border-color] duration-150 ease-[ease] hover:text-[#1f2937] motion-reduce:transition-none " +
              FOCUS_RING +
              (activeTab === id
                ? " border-[#00b95c] font-semibold text-black"
                : " border-transparent text-[#6b7280]")
            }
            onClick={() => onTabChange(id)}
          >
            {label}
          </button>
        ))}
      </div>
    </>
  );
}