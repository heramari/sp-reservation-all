import PageHeader from "./PageHeader";

// Building skyline for the Rooms page banner.
const artwork = (
  <svg
    className="page-banner__pattern"
    viewBox="0 0 400 160"
    preserveAspectRatio="xMaxYMid meet"
    aria-hidden="true"
  >
    {/* Ground */}
    {/* <path d="M190 140h210v20H190z" fill="#084f2a" />
    <path d="M190 140h210" stroke="#32a861" strokeWidth="3" /> */}

      <g transform="translate(0 20)">
          {/* Building on the left */}
          <path d="M214 75h48v65h-48z" fill="#79c990" />
          <path d="M220 68h36v7h-36z" fill="#bfe8ca" />
          <g fill="#d8f1df">
            <rect x="222" y="84" width="8" height="9" rx="1.5" />
            <rect x="245" y="84" width="8" height="9" rx="1.5" />
            <rect x="222" y="102" width="8" height="9" rx="1.5" />
            <rect x="245" y="102" width="8" height="9" rx="1.5" />
            <rect x="222" y="120" width="8" height="9" rx="1.5" />
            <rect x="245" y="120" width="8" height="9" rx="1.5" />
          </g>

          {/* Main building */}
          <rect x="264" y="34" width="67" height="106" rx="3" fill="#d8f1df" />
          <path d="M272 27h51v7h-51z" fill="#bfe8ca" />
          <g fill="#79c990">
            <rect x="275" y="46" width="10" height="10" rx="2" />
            <rect x="292" y="46" width="10" height="10" rx="2" />
            <rect x="309" y="46" width="10" height="10" rx="2" />
            <rect x="275" y="65" width="10" height="10" rx="2" />
            <rect x="292" y="65" width="10" height="10" rx="2" />
            <rect x="309" y="65" width="10" height="10" rx="2" />
            <rect x="275" y="84" width="10" height="10" rx="2" />
            <rect x="292" y="84" width="10" height="10" rx="2" />
            <rect x="309" y="84" width="10" height="10" rx="2" />
          </g>

          {/* Main entrance */}
          <path d="M288 140v-19a9 9 0 0 1 18 0v19" fill="#0f7f41" />
          <path d="M297 112v28" stroke="#bfe8ca" strokeWidth="2" />

          {/* Building on the right */}
          <path d="M334 57h48v83h-48z" fill="#35a860" />
          <path d="M342 50h32v7h-32z" fill="#79c990" />
          <g fill="#bfe8ca">
            <rect x="342" y="68" width="10" height="10" rx="2" />
            <rect x="364" y="68" width="10" height="10" rx="2" />
            <rect x="342" y="87" width="10" height="10" rx="2" />
            <rect x="364" y="87" width="10" height="10" rx="2" />
            <rect x="342" y="106" width="10" height="10" rx="2" />
            <rect x="364" y="106" width="10" height="10" rx="2" />
          </g>
      </g>
    
  </svg>
);

export default function RoomsHeader({
  title = "Rooms",
  subtitle = "Browse the lab's rooms and check their capacity and location.",
}) {
  return <PageHeader title={title} subtitle={subtitle} artwork={artwork} />;
}
