export const ICONS = {
  calendar: "M8 2v4M16 2v4M3 10h18M5 4h14v17H5zM12 13v5M9.5 15.5h5",
  upload: "M12 16V4M7 9l5-5 5 5M4 16v4h16v-4",
  close: "M18 6L6 18M6 6l12 12",
};

export function Icon({ path, size = 14 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}
