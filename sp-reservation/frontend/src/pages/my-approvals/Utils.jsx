export function getFullName({ firstName, middleInitial, lastName }) {
  const mi = middleInitial ? `${middleInitial.charAt(0).toUpperCase()}. ` : "";
  return `${firstName} ${mi}${lastName}`;
}

export const formatDateTime = (date) =>
  `${date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  })} | ${date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  })}`;

export const formatDate = (date) =>
  date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export function timeAgo(date) {
  const mins = Math.floor((Date.now() - date) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

export const daysWaiting = (date) => Math.floor((Date.now() - date) / 86400000);

// Ignores the 2nd click of a double-click so an extra click cannot hit the next button
export const once = (fn) => (e) => {
  if (e.detail > 1) return;
  fn();
};