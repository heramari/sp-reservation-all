import { useMemo, useState } from "react";
import ResourceCard from "../cards/ResourceCard";
import ResourceToolbar from "./ResourceToolbar";

export default function ResourceCatalog({
  header,
  items,
  role = "user",
  searchPlaceholder,
  emptyMessage,
  getSearchText,
  mapCardProps,
  onViewDetails,
  onAdd,
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      getSearchText(item).toLowerCase().includes(q)
    );
  }, [items, query, getSearchText]);

  return (
    <div>
      {header}

      <ResourceToolbar
        query={query}
        onQueryChange={setQuery}
        searchPlaceholder={searchPlaceholder}
        canAdd={role === "admin"}
        onAdd={onAdd}
      />

      {filtered.length === 0 ? (
        <p className="my-6 text-[13px] text-[#6b7280]">{emptyMessage}</p>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
          {filtered.map((item) => {
            const cardProps = mapCardProps(item);
            return (
              <ResourceCard
                key={cardProps.id}
                {...cardProps}
                onViewDetails={() => onViewDetails(item)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}