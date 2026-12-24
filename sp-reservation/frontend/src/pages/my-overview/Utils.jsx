// Utils.js
export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const RANGES = [
  { id: "this-week", label: "This Week" },
  { id: "last-week", label: "Last Week" },
];

export const EMPTY_STATS = {
  totalReservations: 0,
  approvedUsers: 0,
  pendingUsers: 0,
};

// Always returns 7 numbers, Monday to Sunday
export function normalizeWeekValues(data = []) {
  return DAYS.map((_, i) => data[i] ?? 0);
}

//-----
export function getSearchBadgeStyle(item) {
  if (item.type === "user") {
    const role = (item.role || item.meta || "").toLowerCase();
    if (role === "admin") return "bg-[#e0f2fe] text-[#0369a1]"; // Blue
    if (role === "faculty") return "bg-[#fef9c3] text-[#854d0e]"; // Yellow
  }
  return "bg-[#e8f8ef] text-[#0b6b36]"; // Green (user / default)
}

export function normalizeSearchResults(results) {
  if (!results) return { userRows: [], roomRows: [], equipmentRows: [], totalCount: 0 };

  const userRows = (results.users || []).map((item) => ({
    ...item,
    type: "user",
    typeLabel: item.role
      ? item.role.charAt(0).toUpperCase() + item.role.slice(1)
      : "User",
    path: "/users",
  }));

  const roomRows = (results.rooms || []).map((item) => ({
    ...item,
    type: "room",
    path: "/rooms",
  }));

  const equipmentRows = (results.equipment || []).map((item) => ({
    ...item,
    type: "equipment",
    path: "/equipment",
  }));

  return {
    userRows,
    roomRows,
    equipmentRows,
    totalCount: userRows.length + roomRows.length + equipmentRows.length,
  };
}