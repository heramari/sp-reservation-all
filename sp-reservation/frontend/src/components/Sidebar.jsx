import { NavLink, useLocation } from "react-router-dom";

// One config for all roles. Each item lists which roles can see it,
// so the same Sidebar works for admin, faculty, and regular users later.
const NAV_ITEMS = [
  { label: "Overview", to: "/overview", roles: ["admin"] },
  { label: "Lab Calendar", to: "/calendar", roles: ["admin", "faculty", "user"] },
  { label: "Equipment", to: "/equipment", roles: ["admin", "faculty", "user"] },
  { label: "Rooms", to: "/rooms", roles: ["admin", "faculty", "user"] },
  { label: "My Profile", to: "/profile", roles: ["admin", "faculty", "user"] },
  { label: "Users", to: "/users", roles: ["admin"] },
  { label: "Approvals", to: "/approvals", roles: ["admin", "faculty"] },
  // { label: "Contact Us", to: "/contact", roles: ["admin", "faculty", "user"] },
];

/* ---------- Shared Tailwind class strings ---------- */

// Visible keyboard focus ring (green), same for links and the sign out button.
const FOCUS_RING =
  "focus-visible:[outline:2px_solid_#00b95c] focus-visible:[outline-offset:2px]";

// The springy easing used by the pill and the sliding labels.
const SPRING = "duration-[350ms] ease-[cubic-bezier(0.34,1.3,0.64,1)]";

function SignOutIcon() {
  return (
    <svg
      className="transition-transform duration-200 ease-in-out group-hover:translate-x-0.75 motion-reduce:transition-none"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

export default function Sidebar({ role = "admin", onSignOut }) {
  const { pathname } = useLocation();
  const items = NAV_ITEMS.filter((item) => item.roles.includes(role));

  // Which row is active? The green pill slides to this row.
  const activeIndex = items.findIndex(
    (item) => pathname === item.to || pathname.startsWith(item.to + "/")
  );

  return (
    <aside className="sticky top-15.5 flex h-[calc(100vh-3.875rem)] w-62.5 shrink-0 flex-col justify-between overflow-y-auto box-border border-r border-[#e5e7eb] bg-white px-1.5 pt-5 pb-6 [--row-height:46px] [--row-gap:6px]">
      <nav
        className="relative"
        aria-label="Main navigation"
        style={{ "--active-index": Math.max(activeIndex, 0) }}
      >
        {/* Sliding green pill (decorative) */}
        <div
          className={
            "absolute inset-x-0 top-0 h-(--row-height) rounded-lg bg-[#00b95c] " +
            "translate-y-0 [transition:transform_0.35s_cubic-bezier(0.34,1.3,0.64,1),opacity_0.2s_ease] motion-reduce:transition-none" +
            (activeIndex < 0 ? " opacity-0" : "")
          }
          style={{
            transform:
              "translateY(calc(var(--active-index) * (var(--row-height) + var(--row-gap))))",
          }}
          aria-hidden="true"
        />

        <ul className="relative m-0 flex list-none flex-col gap-(--row-gap) p-0">
          {items.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  "group flex h-(--row-height) items-center rounded-lg px-7.5 text-[13px] no-underline " +
                  "transition-[background-color,color] duration-200 ease-in-out motion-reduce:transition-none " +
                  FOCUS_RING +
                  (isActive
                    ? // Active: the pill behind provides the green, so the link itself is clear
                      " bg-transparent font-semibold text-white hover:bg-transparent"
                    : // Hover: soft green wash
                      " bg-transparent font-medium text-[#1f2937] hover:bg-[#f0fdf4]")
                }
              >
                {({ isActive }) => (
                  // The label is what slides (transform is smoother than animating padding)
                  <span
                    className={
                      "inline-block transition-transform motion-reduce:transition-none " +
                      SPRING +
                      (isActive
                        ? // Active: slides left, in step with the pill arriving
                          " -translate-x-3.5"
                        : // Hover: nudges right
                          " translate-x-0 group-hover:translate-x-1")
                    }
                  >
                    {item.label}
                  </span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mx-2.5 border-t border-[#e5e7eb] px-2.5 pt-4">
        <button
          type="button"
          onClick={onSignOut}
          className={
            "group flex cursor-pointer items-center gap-2 border-0 bg-transparent py-1.5 text-[13px] font-medium text-[#d40000] " +
            FOCUS_RING
          }
        >
          <SignOutIcon />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
