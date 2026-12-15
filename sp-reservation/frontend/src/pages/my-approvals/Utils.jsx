// Utils.jsx
export function getFullName({ firstName = "", middleInitial = "", lastName = "" } = {}) {
  const mi = middleInitial ? `${middleInitial.charAt(0).toUpperCase()}. ` : "";
  return `${firstName} ${mi}${lastName}`.trim();
}

const toDate = (date) => (date instanceof Date ? date : new Date(date));

export const formatDateTime = (date) => {
  const d = toDate(date);
  return `${d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  })} | ${d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  })}`;
};

export const formatDate = (date) =>
  toDate(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export function timeAgo(date) {
  const ms = toDate(date).getTime();
  const mins = Math.floor((Date.now() - ms) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

export const daysWaiting = (date) =>
  Math.floor((Date.now() - toDate(date).getTime()) / 86400000);

// Ignores the 2nd click of a double-click so an extra click cannot hit the next button
export const once = (fn) => (e) => {
  if (e.detail > 1) return;
  fn();
};