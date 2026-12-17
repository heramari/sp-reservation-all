import { useState } from "react";
import { SearchIcon } from "./Icons";
import { CARD, FOCUS_RING } from "./Styles";

function getBadgeStyle(item) {
  if (item.type === "user") {
    const role = (item.role || item.meta || "").toLowerCase();
    if (role === "admin") return "bg-[#e0f2fe] text-[#0369a1]"; // Blue
    if (role === "faculty") return "bg-[#fef9c3] text-[#854d0e]"; // Yellow
    return "bg-[#e8f8ef] text-[#0b6b36]"; // Green (user)
  }
  return "bg-[#e8f8ef] text-[#0b6b36]";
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

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (q) {
      onSearch?.(q, "all");
    } else {
      onClear?.();
    }
  };

  const handleChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    if (!val.trim()) onClear?.();
  };

  const userRows = results
    ? (results.users || []).map((item) => ({
        ...item,
        type: "user",
        typeLabel: item.role
          ? item.role.charAt(0).toUpperCase() + item.role.slice(1)
          : "User",
        path: "/users",
      }))
    : [];

  const roomRows = results
    ? (results.rooms || []).map((item) => ({
        ...item,
        type: "room",
        path: "/rooms",
      }))
    : [];

  const equipmentRows = results
    ? (results.equipment || []).map((item) => ({
        ...item,
        type: "equipment",
        path: "/equipment",
      }))
    : [];

  const totalCount = userRows.length + roomRows.length + equipmentRows.length;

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

          {/* Users Table */}
          {userRows.length > 0 && (
            <div className="overflow-x-auto rounded-xl border border-[#e5ede7]">
              <table className="w-full table-fixed border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#e5ede7] bg-[#f3f4f6] text-[11px] font-semibold tracking-wide text-[#9ca3af] uppercase">
                    <th className="w-[25%] px-4 py-2.5">Name</th>
                    <th className="w-[25%] px-4 py-2.5">Email</th>
                    <th className="w-[20%] px-4 py-2.5">Classification</th>
                    <th className="w-[15%] px-4 py-2.5">Role</th>
                    <th className="w-[15%] px-4 py-2.5 text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef3ef] bg-white">
                  {userRows.map((item) => (
                    <tr
                      key={`user-${item.id}`}
                      className="transition-colors hover:bg-[#f9fafb]"
                    >
                      <td className="px-4 py-3 font-semibold text-[#1f2937]">
                        {item.title}
                      </td>
                      <td className="px-4 py-3 break-all text-[#4b5563]">
                        {item.subtitle || "—"}
                      </td>
                      <td className="px-4 py-3 text-[#4b5563]">
                        {item.classification || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getBadgeStyle(
                            item
                          )}`}
                        >
                          {item.typeLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectResult?.(item.path, item)}
                          className={
                            "cursor-pointer rounded-md border border-[#d1d5db] bg-white px-3.5 py-1.5 text-[12px] font-medium whitespace-nowrap text-[#111827] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:bg-[#f9fafb] " +
                            FOCUS_RING
                          }
                        >
                          View Profile
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Rooms Table */}
          {roomRows.length > 0 && (
            <div className="overflow-x-auto rounded-xl border border-[#e5ede7]">
              <table className="w-full table-fixed border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#e5ede7] bg-[#f3f4f6] text-[11px] font-semibold tracking-wide text-[#9ca3af] uppercase">
                    <th className="w-[30%] px-4 py-2.5">Room Name</th>
                    <th className="w-[30%] px-4 py-2.5">Location</th>
                    <th className="w-[25%] px-4 py-2.5">Capacity</th>
                    <th className="w-[15%] px-4 py-2.5 text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef3ef] bg-white">
                  {roomRows.map((item) => (
                    <tr
                      key={`room-${item.id}`}
                      className="transition-colors hover:bg-[#f9fafb]"
                    >
                      <td className="px-4 py-3 font-semibold text-[#1f2937]">
                        {item.title}
                      </td>
                      <td className="px-4 py-3 text-[#4b5563]">
                        {item.subtitle || "—"}
                      </td>
                      <td className="px-4 py-3 text-[#4b5563]">
                        {item.capacity ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectResult?.(item.path, item)}
                          className={
                            "cursor-pointer rounded-md border border-[#d1d5db] bg-white px-3.5 py-1.5 text-[12px] font-medium whitespace-nowrap text-[#111827] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:bg-[#f9fafb] " +
                            FOCUS_RING
                          }
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Equipment Table */}
          {equipmentRows.length > 0 && (
            <div className="overflow-x-auto rounded-xl border border-[#e5ede7]">
              <table className="w-full table-fixed border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#e5ede7] bg-[#f3f4f6] text-[11px] font-semibold tracking-wide text-[#9ca3af] uppercase">
                    <th className="w-[30%] px-4 py-2.5">Equipment Name</th>
                    <th className="w-[30%] px-4 py-2.5">Location</th>
                    <th className="w-[25%] px-4 py-2.5">Total Quantity</th>
                    <th className="w-[15%] px-4 py-2.5 text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef3ef] bg-white">
                  {equipmentRows.map((item) => (
                    <tr
                      key={`equipment-${item.id}`}
                      className="transition-colors hover:bg-[#f9fafb]"
                    >
                      <td className="px-4 py-3 font-semibold text-[#1f2937]">
                        {item.title}
                      </td>
                      <td className="px-4 py-3 text-[#4b5563]">
                        {item.subtitle || "—"}
                      </td>
                      <td className="px-4 py-3 text-[#4b5563]">
                        {item.quantity ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectResult?.(item.path, item)}
                          className={
                            "cursor-pointer rounded-md border border-[#d1d5db] bg-white px-3.5 py-1.5 text-[12px] font-medium whitespace-nowrap text-[#111827] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:bg-[#f9fafb] " +
                            FOCUS_RING
                          }
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}