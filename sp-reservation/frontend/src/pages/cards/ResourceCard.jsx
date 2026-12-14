/* ---------- Icons (pick one with the `icon` key in `meta`) ---------- */

const svgProps = {
  width: 12,
  height: 12,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  className: "text-[#00a651]",
  "aria-hidden": true,
};

function PinIcon() {
  return (
    <svg {...svgProps}>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function BoxIcon() {
  return (
    <svg {...svgProps}>
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg {...svgProps}>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

const ICONS = { pin: PinIcon, box: BoxIcon, users: UsersIcon };

/* ---------- Card ---------- */

// A general card for anything shown in a grid (equipment, rooms, ...).
// It doesn't know about database fields. The page maps its data to these props:
//   name          title text
//   description   optional, one or two lines under the title
//   imageUrl      optional photo (shows "No photo" when empty)
//   status        optional, a badge shows when it's not "available"
//   meta          small icon + text items, e.g. [{ icon: "pin", text: "Rm 134" }]
//   onViewDetails called when the button is clicked
export default function ResourceCard({
  name,
  description,
  imageUrl,
  status,
  meta = [],
  buttonLabel = "View Details",
  onViewDetails,
}) {
  const isAvailable = !status || status.toLowerCase() === "available";

  return (
    <article className="flex flex-col rounded-xl border border-[#e5e7eb] bg-white p-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-[border-color,box-shadow] duration-150 ease-[ease] hover:border-[#b7e4c7] hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
      <div className="relative mb-3 flex aspect-video items-center justify-center overflow-hidden rounded-[10px] border border-[#e5e7eb] bg-white">
        {imageUrl ? (
          <img className="h-full w-full object-contain" src={imageUrl} alt={name} />
        ) : (
          <span className="text-[11px] text-[#9ca3af]">No photo</span>
        )}

        {/* Only shown when the item is not available (e.g. under maintenance) */}
        {!isAvailable && (
          <span className="absolute top-1.5 right-1.5 rounded-[999px] bg-[#fff4d6] px-2 py-0.5 text-[10px] font-semibold text-[#7a4b00] capitalize">
            {status}
          </span>
        )}
      </div>

      <h3 className="m-0 text-[14px] font-bold text-black">{name}</h3>
      {description && (
        <p className="mt-1 mb-2.5 line-clamp-2 overflow-hidden text-[11px] leading-[1.45] text-[#6b7280]">
          {description}
        </p>
      )}

      {/* Cards without a description (like rooms) get extra space between name and meta */}
      <div
        className={
          "mt-auto mb-3 flex gap-3.5 text-[10px] font-semibold text-[#1f2937]" +
          (description ? "" : " pt-2")
        }
      >
        {meta.map(({ icon, text }) => {
          const Icon = ICONS[icon];
          return (
            <span key={`${icon}-${text}`} className="inline-flex items-center gap-1.25">
              {Icon && <Icon />}
              {text}
            </span>
          );
        })}
      </div>

      <button
        type="button"
        className="cursor-pointer rounded-lg border-0 bg-[#efefef] px-0 py-2.25 text-[12px] font-semibold text-[#6b7280] transition-[background-color,color] duration-150 ease-[ease] hover:bg-[#00b95c] hover:text-white focus-visible:[outline:2px_solid_#00b95c] focus-visible:outline-offset-2"
        onClick={() => onViewDetails?.()}
      >
        {buttonLabel}
      </button>
    </article>
  );
}