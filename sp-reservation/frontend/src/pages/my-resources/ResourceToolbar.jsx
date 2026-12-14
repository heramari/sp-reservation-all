import { PlusIcon, SearchIcon } from "./Icons";

export default function ResourceToolbar({
  query,
  onQueryChange,
  searchPlaceholder,
  canAdd,
  onAdd,
}) {
  return (
    <div className="mb-4.5 flex flex-wrap items-center justify-between gap-3">
      <div className="relative max-w-95 min-w-50 flex-1 text-[#6b7280]">
        <input
          type="search"
          className="box-border w-full rounded-[999px] border border-[#e5e7eb] bg-white py-2.5 pr-10 pl-4 text-[13px] text-[#1f2937] placeholder:text-[#9ca3af] focus-visible:[outline:2px_solid_#00b95c] focus-visible:outline-offset-1 [&::-webkit-search-cancel-button]:hidden"
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
        />
        <SearchIcon className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2" />
      </div>

      {canAdd && (
        <button
          type="button"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border-0 bg-[#00b95c] px-5 py-2.5 text-[13px] font-semibold text-white transition-[background-color] duration-150 ease-[ease] hover:bg-[#00a651] focus-visible:[outline:2px_solid_#00b95c] focus-visible:outline-offset-2"
          onClick={onAdd}
        >
          <PlusIcon />
          Add
        </button>
      )}
    </div>
  );
}