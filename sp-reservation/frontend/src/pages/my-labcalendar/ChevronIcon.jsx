export default function ChevronIcon({ direction = "down" }) {
  const points = {
    left: "15 18 9 12 15 6",
    right: "9 18 15 12 9 6",
    down: "6 9 12 15 18 9",
  }[direction];

  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points={points} />
    </svg>
  );
}