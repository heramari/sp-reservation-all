import { useState } from "react";
import { SearchIcon } from "./Icons";
import { CARD, FOCUS_RING } from "./Styles";
import { getSearchBadgeStyle, normalizeSearchResults } from "./Utils";

function SearchResultsTable({ rows, keyPrefix, columns, actionLabel, onSelectResult }) {
  if (rows.length === 0) return null;

  return (
    <div className="overflow-x-auto rounded-xl border border-[#e5ede7]">
      <table className="w-full table-fixed border-collapse text-left text-[13px]">
        <thead>
          <tr className="border-b border-[#e5ede7] bg-[#f3f4f6] text-[11px] font-semibold tracking-wide text-[#9ca3af] uppercase">
            {columns.map((col) => (
              <th key={col.label} className={`${col.width} px-4 py-2.5`}>
                {col.label}
              </th>
            ))}
            <th className="w-[15%] px-4 py-2.5 text-right" />
          </tr>
        </thead>
        <tbody className="divide-y divide-[#eef3ef] bg-white">
          {rows.map((item) => (
            <tr
              key={`${keyPrefix}-${item.id}`}
              className="transition-colors hover:bg-[#f9fafb]"
            >
              {columns.map((col) => (
                <td key={col.label} className={`px-4 py-3 ${col.className || "text-[#4b5563]"}`}>
                  {col.render(item)}
                </td>
              ))}
              <td className="px-4 py-3 text-right">
                <button
                  type="button"
                  onClick={() => onSelectResult?.(item.path, item)}
                  className={
                    "cursor-pointer rounded-md border border-[#d1d5db] bg-white px-3.5 py-1.5 text-[12px] font-medium whitespace-nowrap text-[#111827] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:bg-[#f9fafb] " +
                    FOCUS_RING
                  }
                >
                  {actionLabel}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function SearchCard({
  onSearch,
  results = null,
  loading = false,
  searchedQuery = "",
  onClear,
  onSelectResult,
}) {
  const [query, setQuery] = useState("");
  const { userRows, roomRows, equipmentRows, totalCount } = normalizeSearchResults(results);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (q) onSearch?.(q, "all");
    else onClear?.();
  };

  const handleChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    if (!val.trim()) onClear?.();
  };

  return (
    <section className={`${CARD} p-5`}>
      <form role="search" onSubmit={handleSearch}>
        <label
          className="mb-2.5 block text-[13px] font-bold text-[#0b6b36]"
          htmlFor="overview-search-input"
        >
          Search users, rooms, and equipment
        </label>

        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#6b7280]" />
          <input
            id="overview-search-input"
            type="search"
            className={
              "box-border w-full rounded-[999px] border border-[#dfe9e1] bg-[#f8fbf8] py-3 pr-24 pl-10.5 text-[13px] text-[#1f2937] placeholder:text-[#9ca3af] [&::-webkit-search-cancel-button]:hidden " +
              FOCUS_RING
            }
            placeholder="Search"
            value={query}
            onChange={handleChange}
          />
          <button
            type="submit"
            disabled={loading}
            className={
              "absolute top-1/2 right-1.5 -translate-y-1/2 cursor-pointer rounded-[999px] border-0 bg-[#00b95c] px-5 py-2 text-[12px] font-semibold text-white transition-[background-color] duration-150 ease-[ease] hover:bg-[#00a651] disabled:opacity-60 motion-reduce:transition-none " +
              FOCUS_RING
            }
          >
            {loading ? "..." : "Search"}
          </button>
        </div>
      </form>

      {results && (
        <div className="mt-4 flex flex-col gap-4 border-t border-[#e5ede7] pt-3.5">
          <div className="text-[12px] text-[#6b7280]">
            {totalCount} result{totalCount === 1 ? "" : "s"} for{" "}
            <strong className="text-[#1f2937]">"{searchedQuery}"</strong>
          </div>

          {totalCount === 0 && (
            <p className="m-0 py-3 text-[13px] text-[#6b7280]">
              No matching users, rooms, or equipment found.
            </p>
          )}

          <SearchResultsTable
            rows={userRows}
            keyPrefix="user"
            actionLabel="View Profile"
            onSelectResult={onSelectResult}
            columns={[
              { label: "Name", width: "w-[25%]", className: "font-semibold text-[#1f2937]", render: (item) => item.title },
              { label: "Email", width: "w-[25%]", className: "break-all text-[#4b5563]", render: (item) => item.subtitle || "—" },
              { label: "Classification", width: "w-[20%]", render: (item) => item.classification || "—" },
              {
                label: "Role",
                width: "w-[15%]",
                render: (item) => (
                  <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getSearchBadgeStyle(item)}`}>
                    {item.typeLabel}
                  </span>
                ),
              },
            ]}
          />

          <SearchResultsTable
            rows={roomRows}
            keyPrefix="room"
            actionLabel="View Details"
            onSelectResult={onSelectResult}
            columns={[
              { label: "Room Name", width: "w-[30%]", className: "font-semibold text-[#1f2937]", render: (item) => item.title },
              { label: "Location", width: "w-[30%]", render: (item) => item.subtitle || "—" },
              { label: "Capacity", width: "w-[25%]", render: (item) => item.capacity ?? "—" },
            ]}
          />

          <SearchResultsTable
            rows={equipmentRows}
            keyPrefix="equipment"
            actionLabel="View Details"
            onSelectResult={onSelectResult}
            columns={[
              { label: "Equipment Name", width: "w-[30%]", className: "font-semibold text-[#1f2937]", render: (item) => item.title },
              { label: "Location", width: "w-[30%]", render: (item) => item.subtitle || "—" },
              { label: "Total Quantity", width: "w-[25%]", render: (item) => item.quantity ?? "—" },
            ]}
          />
        </div>
      )}
    </section>
  );
}