import PageHeader from "./PageHeader";

// Microscope artwork for the Equipment page banner.
const artwork = (
  <svg
    className="page-banner__pattern"
    viewBox="0 0 400 160"
    preserveAspectRatio="xMaxYMid meet"
    aria-hidden="true"
  >
    {/* Lab bench */}
    <path d="M190 140h210v20H190z" fill="#084f2a" />
    <path d="M190 140h210" stroke="#32a861" strokeWidth="3" />

    {/* Microscope arm */}
    <path
      d="M315 53c22 8 35 25 35 46 0 17-10 30-26 36"
      fill="none"
      stroke="#bfe8ca"
      strokeWidth="12"
      strokeLinecap="round"
    />

    {/* Eyepiece and angled body */}
    <g transform="rotate(-30 291 49)">
      <rect x="282" y="18" width="18" height="42" rx="4" fill="#f2fbf4" />
      <rect x="279" y="14" width="24" height="9" rx="3" fill="#bfe8ca" />
      <rect x="279" y="55" width="24" height="10" rx="3" fill="#79c990" />
    </g>

    {/* Objective lens */}
    <path
      d="M304 67l8 5-5 9-8-5z"
      fill="#d8f1df"
    />

    {/* Stage */}
    <rect x="279" y="88" width="52" height="7" rx="3.5" fill="#f2fbf4" />
    <path
      d="M300 86h12"
      stroke="#35a860"
      strokeWidth="3"
      strokeLinecap="round"
    />

    {/* Focus knob */}
    <circle cx="340" cy="82" r="9" fill="#35a860" />
    <circle cx="340" cy="82" r="4" fill="#bfe8ca" />

    {/* Support and base */}
    <path
      d="M316 96v22c0 8-5 13-13 13"
      fill="none"
      stroke="#d8f1df"
      strokeWidth="8"
      strokeLinecap="round"
    />
    <path
      d="M276 139c1-9 7-14 17-14h38c10 0 16 5 17 14h-72Z"
      fill="#f2fbf4"
    />
    <path
      d="M277 139h70"
      stroke="#bfe8ca"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
);

export default function EquipmentHeader({
  title = "Equipment",
  subtitle = "Browse the lab's equipment and see where each item is kept.",
}) {
  return <PageHeader title={title} subtitle={subtitle} artwork={artwork} />;
}
