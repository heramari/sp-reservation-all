import { useState } from "react";
import { SearchIcon } from "./Icons";
import { SCOPES } from "./Data";
import { CARD, FOCUS_RING } from "./Styles";

// Search box with filter chips. Calls onSearch(query, scope) when submitted.
export default function SearchCard({ onSearch }) {
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState(SCOPES[0].id);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (q) onSearch(q, scope);
  };

  return (
    <section className={`${CARD} p-5`}>
      <form role="search" onSubmit={handleSearch}>
        <label className="mb-2.5 block text-[13px] font-bold text-[#0b6b36]" htmlFor="overview-search-input">
          Search users, rooms, and equipment
        </label>

        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#6b7280]" />
          <input
            id="overview-search-input"
            type="search"
            className={
              "box-border w-full rounded-[999px] border border-[#dfe9e1] bg-[#f8fbf8] py-3 pr-10.5 pl-10.5 text-[13px] text-[#1f2937] placeholder:text-[#9ca3af] [&::-webkit-search-cancel-button]:hidden " +
              FOCUS_RING
            }
            placeholder="Search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            type="submit"
            className={
              "absolute top-1/2 right-1.5 -translate-y-1/2 cursor-pointer rounded-[999px] border-0 bg-[#00b95c] px-5 py-2 text-[12px] font-semibold text-white transition-[background-color] duration-150 ease-[ease] hover:bg-[#00a651] motion-reduce:transition-none " +
              FOCUS_RING
            }
          >
            Search
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Search in">
          {SCOPES.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={scope === id}
              className={
                "cursor-pointer rounded-[999px] border px-3.5 py-1.25 text-[12px] font-semibold transition-[background-color,color,border-color] duration-150 ease-[ease] motion-reduce:transition-none " +
                FOCUS_RING +
                (scope === id
                  ? " border-[#0b6b36] bg-[#0b6b36] text-white"
                  : " border-[#dfe9e1] bg-white text-[#374151] hover:bg-[#f0fdf4]")
              }
              onClick={() => setScope(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </form>
    </section>
  );
}
