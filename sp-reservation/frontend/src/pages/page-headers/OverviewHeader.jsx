import PageHeader from "./PageHeader";

// Laboratory glassware resting on a bench.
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

    {/* Flask */}
    <path
      d="M238 36h24v36l25 52c4 8 1 15-8 15h-58c-9 0-12-7-8-15l25-52V36Z"
      fill="#d8f1df"
      opacity="0.85"
    />
    <path
      d="M224 105h52l11 23c3 6-1 11-8 11h-58c-7 0-11-5-8-11l11-23Z"
      fill="#79c990"
    />
    <path
      d="M235 36h30"
      stroke="#bfe8ca"
      strokeWidth="5"
      strokeLinecap="round"
    />

    {/* Beaker */}
    <path
      d="M294 49h53l-4 80c-.3 6-4 10-10 10h-25c-6 0-9.7-4-10-10l-4-80Z"
      fill="#bfe8ca"
      opacity="0.9"
    />
    <path
      d="M298 91h45l-2 38c-.3 5-3 8-8 8h-25c-5 0-7.7-3-8-8l-2-38Z"
      fill="#35a860"
    />
    <path
      d="M291 49h59"
      stroke="#d8f1df"
      strokeWidth="5"
      strokeLinecap="round"
    />

    {/* Beaker measurement marks */}
    <path
      d="M328 65h10M332 73h6M328 81h10M332 89h6"
      stroke="#0f7f41"
      strokeWidth="2"
      strokeLinecap="round"
    />

    {/* Test tube */}
    <path
      d="M360 59h17v61a8.5 8.5 0 0 1-17 0V59Z"
      fill="#f2fbf4"
      opacity="0.9"
    />
    <path
      d="M360 100h17v20a8.5 8.5 0 0 1-17 0v-20Z"
      fill="#79c990"
    />
    <path
      d="M357 59h23"
      stroke="#d8f1df"
      strokeWidth="4"
      strokeLinecap="round"
    />

    {/* Rack holding the test tube */}
    <path
      d="M354 112h29v6h-29z"
      fill="#084f2a"
    />
    <path
      d="M357 118v21m23-21v21"
      stroke="#084f2a"
      strokeWidth="4"
    />

  </svg>
);

export default function OverviewHeader({
  title = "Overview",
  subtitle = "A summary of what is happening in the lab.",
}) {
  return <PageHeader title={title} subtitle={subtitle} artwork={artwork} />;
}
