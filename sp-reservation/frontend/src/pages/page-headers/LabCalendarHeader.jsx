import PageHeader from "./PageHeader";

/* Calendar artwork for the Lab Calendar banner:
   booking bars, a big calendar with a dragged date range, and a clock.
   The banner itself (size, colors, text) comes from PageHeader and is not changed here. */
const artwork = (
  <svg
    className="page-banner__pattern"
    viewBox="0 0 520 160"
    preserveAspectRatio="xMaxYMid meet"
    aria-hidden="true"
  >
    {/* Soft background circles, like the other banners */}
    <circle cx="480" cy="10" r="90" fill="#0f7f41" />
    <circle cx="300" cy="172" r="80" fill="#13914c" />

    {/* Layer behind the calendar */}
    <rect
      x="240"
      y="30"
      width="140"
      height="104"
      rx="16"
      fill="#35a860"
      opacity="0.45"
      transform="rotate(-6 240 30)"
    />

    {/* Calendar body */}
    <rect x="230" y="26" width="140" height="108" rx="16" fill="#f2fbf4" />

    {/* Calendar top */}
    <path
      d="M230 42c0-8.837 7.163-16 16-16h108c8.837 0 16 7.163 16 16v14H230V42Z"
      fill="#bfe8ca"
    />

    {/* Calendar binding */}
    <path
      d="M262 18v16M338 18v16"
      fill="none"
      stroke="#0b6b36"
      strokeWidth="5"
      strokeLinecap="round"
    />

    {/* First row of dates */}
    <g fill="#cbead3">
      <rect x="247" y="64" width="16" height="12" rx="3" />
      <rect x="277" y="64" width="16" height="12" rx="3" />
      <rect x="307" y="64" width="16" height="12" rx="3" />
      <rect x="337" y="64" width="16" height="12" rx="3" />
    </g>

    {/* Selected range: a green bar with a date at each stop */}
    <rect x="241" y="84" width="88" height="20" rx="10" fill="#00b95c" />
    <g fill="#e1f5e6">
      <rect x="247" y="88" width="16" height="12" rx="3" />
      <rect x="277" y="88" width="16" height="12" rx="3" />
      <rect x="307" y="88" width="16" height="12" rx="3" />
    </g>
    <rect x="337" y="88" width="16" height="12" rx="3" fill="#cbead3" />

    {/* Last row of dates */}
    <g fill="#cbead3">
      <rect x="247" y="110" width="16" height="12" rx="3" />
      <rect x="277" y="110" width="16" height="12" rx="3" />
      <rect x="307" y="110" width="16" height="12" rx="3" />
    </g>

    {/* Mouse pointer finishing the drag */}
    <path
      transform="translate(318 92)"
      d="M0 0V18L4.6 13.8L7.6 21L10.6 19.7L7.6 12.6H14Z"
      fill="#0b6b36"
      stroke="#f2fbf4"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />

    {/* Clock badge */}
    <circle cx="414" cy="108" r="26" fill="#0f7f41" />
    <circle cx="414" cy="108" r="18" fill="none" stroke="#e1f5e6" strokeWidth="3" />
    <path
      d="M414 97v11l7 4"
      fill="none"
      stroke="#e1f5e6"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Decorative dots */}
    {/* <circle cx="206" cy="42" r="4" fill="#79c990" />
    <circle cx="210" cy="132" r="3" fill="#b8e5c4" />
    <circle cx="446" cy="52" r="5" fill="#79c990" />
    <circle cx="474" cy="102" r="4" fill="#b8e5c4" /> */}
  </svg>
);

export default function LabCalendarHeader({
  title = "Lab Calendar",
  subtitle = "Click or drag across the dates to choose your booking date.",
}) {
  return <PageHeader title={title} subtitle={subtitle} artwork={artwork} />;
}
