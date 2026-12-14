/* ---------- Placeholder data (replace with your API later) ---------- */

export const PLACEHOLDER_STATS = {
  totalReservations: 3,
  approvedUsers: 2,
  pendingUsers: 1,
};

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const RANGES = [
  { id: "this-week", label: "For this week" },
  { id: "last-week", label: "For last week" },
];

// Number of bookings per day, Monday to Sunday, for each range.
export const PLACEHOLDER_BOOKINGS = {
  "this-week": [1, 3, 6, 5, 4, 0, 0],
  "last-week": [2, 2, 4, 6, 3, 1, 0],
};

// What the search covers. "all" searches users, rooms and equipment together.
export const SCOPES = [
  { id: "all", label: "All" },
  { id: "users", label: "Users" },
  { id: "rooms", label: "Rooms" },
  { id: "equipment", label: "Equipment" },
];
