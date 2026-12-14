import PageHeader from "./PageHeader";

/* Profile artwork for the My Profile banner:
   ID card, user silhouette, privacy shield, and a lock. */
const artwork = (
  <svg
    className="page-banner__pattern"
    viewBox="0 0 520 160"
    preserveAspectRatio="xMaxYMid meet"
    aria-hidden="true"
  >
    {/* soft background circle, like the other banners */}
    <circle cx="505" cy="150" r="80" fill="#0f7f41" />

    <g fill="none" stroke="#2bb868" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      {/* ID card with a clip */}
      <rect x="95" y="20" width="20" height="12" rx="3" fill="#13914c" />
      <rect x="40" y="36" width="130" height="88" rx="8" />
      <circle cx="72" cy="70" r="14" fill="#13914c" />
      <path d="M98 62H150" />
      <path d="M98 76H136" />
      <path d="M52 104H150" />
      <path d="M52 114H116" />

      {/* user silhouette */}
      <path d="M205 132C205 104 225 94 250 94C275 94 295 104 295 132Z" fill="#13914c" />
      <circle cx="250" cy="64" r="22" fill="#13914c" />

      {/* privacy shield with a check */}
      <path d="M390 28L428 42V80C428 104 410 120 390 130C370 120 352 104 352 80V42Z" fill="#13914c" />
      <path d="M374 78L386 90L408 64" strokeWidth="3.5" />

      {/* lock */}
      <path d="M458 78V64a14 14 0 0 1 28 0V78" />
      <rect x="450" y="78" width="44" height="36" rx="6" fill="#13914c" />
      <circle cx="472" cy="94" r="4" fill="#2bb868" stroke="none" />
      <path d="M472 98V105" />
    </g>
  </svg>
);

export default function MyProfileHeader({
  title = "My Profile",
  subtitle = "Make sure all your information is correct. Your personal information stays confidential, and only admins can see your profile.",
}) {
  return <PageHeader title={title} subtitle={subtitle} artwork={artwork} />;
}
