import { useEffect, useRef, useState } from "react";

/* ---------- Placeholder data (replace with the lab's real details) ---------- */

// People students can email. The ERD has no table for this,
// so for now it's a plain list. Later it could come from your API.
const PLACEHOLDER_CONTACTS = [
  { id: "c1", name: "John D. Doe", title: "Asst. Professor", email: "jddoe@up.edu.ph", photoUrl: null },
  { id: "c2", name: "Jane D. Doe", title: "Lab Manager", email: "jddoe2@up.edu.ph", photoUrl: null },
//   { id: "c3", name: "Juan D. Doe", title: "Research Associate", email: "jddoe3@up.edu.ph", photoUrl: null },
];

const PLACEHOLDER_INFO = [
  {
    id: "address",
    icon: "pin",
    label: "Facility Address",
    title: "Institute of Crop Science (ICropS)",
    detail: "College of Agriculture and Food Science, UPLB, Laguna, 4031",
  },
  {
    id: "hours",
    icon: "clock",
    label: "Operating Hours",
    title: "Monday - Friday",
    detail: "8:00 AM - 5:00 PM",
  },
  {
    id: "phone",
    icon: "phone",
    label: "Phone",
    title: "(049) 000-0000",
    detail: "During operating hours",
  },
];

/* ---------- Shared Tailwind class strings ---------- */

// Visible keyboard focus ring (bright green)
const FOCUS_RING = "focus-visible:[outline:2px_solid_#00b95c] focus-visible:[outline-offset:2px]";

const PHOTO = "mb-[14px] h-[96px] w-[96px] rounded-full object-cover";

/* ---------- Icons ---------- */

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

function PinIcon() {
  return (
    <svg width="18" height="18" {...iconProps}>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg width="18" height="18" {...iconProps}>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg width="18" height="18" {...iconProps}>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg width="15" height="15" {...iconProps}>
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="15" height="15" {...iconProps} strokeWidth="2.5">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

const INFO_ICONS = { pin: PinIcon, clock: ClockIcon, phone: PhoneIcon };

/* ---------- Email with a working copy button ---------- */

function CopyableEmail({ email }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      return; // clipboard blocked: the email is still a clickable link
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex max-w-full items-center gap-1.5">
      <a
        href={`mailto:${email}`}
        className={
          "truncate text-[13px] text-[#1f2937] no-underline hover:text-[#0b6b36] hover:underline " + FOCUS_RING
        }
      >
        {email}
      </a>
      <button
        type="button"
        className={
          "inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 transition-[background-color,color] duration-150 ease-[ease] motion-reduce:transition-none " +
          FOCUS_RING +
          (copied
            ? " bg-[#dff5e5] text-[#14532d] hover:bg-[#dff5e5] hover:text-[#14532d]"
            : " bg-transparent text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#1f2937]")
        }
        onClick={handleCopy}
        aria-label={`Copy ${email}`}
        title={copied ? "Copied" : "Copy email"}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </button>
      <span className="sr-only" role="status">{copied ? "Email copied" : ""}</span>
    </div>
  );
}

/* ---------- Page ---------- */

// Shared by every role.
export default function ContactUs({
  contacts = PLACEHOLDER_CONTACTS,
  info = PLACEHOLDER_INFO,
}) {
  return (
    <div>
      <header className="mx-auto mt-2 mb-7 max-w-155 text-center">
        <h2 className="m-0 text-[38px] leading-[1.15] font-bold tracking-[-0.01em] text-[#0b6b36]">
          Contact <span className="text-[#00b95c]">Us</span>
        </h2>
        <p className="mt-3 text-[14px] leading-[1.6] text-[#1f2937]">
          Have any questions about lab reservations, equipment availability, or room schedules?
          You may send an email to:
        </p>
      </header>

      <ul className="mb-7 grid list-none grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4.5 p-0">
        {contacts.map((person) => (
          <li
            key={person.id}
            className="flex flex-col items-center rounded-[14px] border border-[#dfe9e1] bg-white px-5 pt-7 pb-5.5 text-center shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
          >
            {person.photoUrl ? (
              <img className={PHOTO} src={person.photoUrl} alt="" />
            ) : (
              <div className={PHOTO + " bg-[#d9d9d9]"} aria-hidden="true" />
            )}
            <h3 className="m-0 text-[17px] font-bold text-[#0b6b36]">{person.name}</h3>
            <p className="mt-1 text-[12px] text-[#6b7280]">{person.title}</p>
            <hr className="my-4 w-14 border-0 border-t border-[#d1d5db]" />
            <CopyableEmail email={person.email} />
          </li>
        ))}
      </ul>

      <section className="rounded-[14px] bg-[#0b6b36] px-7.5 py-6.5" aria-label="Facility information">
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-x-8 gap-y-6 p-0">
          {info.map(({ id, icon, label, title, detail }) => {
            const Icon = INFO_ICONS[icon];
            return (
              <li key={id} className="flex items-start gap-3.5">
                <span className="inline-flex h-9.5 w-9.5 shrink-0 items-center justify-center rounded-[10px] bg-white text-[#0b6b36]">
                  {Icon && <Icon />}
                </span>
                <div>
                  <p className="text-[10px] font-bold tracking-[0.08em] text-[#9fd9b4] uppercase">{label}</p>
                  <p className="mt-1.25 text-[14px] leading-[1.35] font-bold text-white">{title}</p>
                  {detail && <p className="mt-1.5 text-[12px] leading-normal text-[#c3e6cf]">{detail}</p>}
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
