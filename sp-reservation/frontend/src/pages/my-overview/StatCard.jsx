// Colors for the icon tile and the soft circle on each stat card
const TONES = {
  green: {
    tile: "bg-[linear-gradient(135deg,#00b95c,#0b6b36)] shadow-[0_6px_14px_rgba(0,185,92,0.3)]",
    blob: "bg-[#e8f8ef]",
  },
  amber: {
    tile: "bg-[linear-gradient(135deg,#fbb024,#f59e0b)] shadow-[0_6px_14px_rgba(245,158,11,0.3)]",
    blob: "bg-[#fff4d6]",
  },
};

// One number with an icon. `action` is an optional button shown at the bottom right.
export default function StatCard({ label, value, icon, tone, action }) {
  const t = TONES[tone];

  return (
    <article className="group relative overflow-hidden rounded-[20px] border border-[#dfe9e1] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-[transform,box-shadow] duration-200 ease-[ease] hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(11,107,54,0.12)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      {/* Soft decorative circle, like the banner */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -right-5.5 -bottom-6.5 h-24 w-24 rounded-full transition-transform duration-300 ease-[ease] group-hover:scale-110 motion-reduce:transition-none ${t.blob}`}
      />

      <div className="relative flex items-center gap-3">
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] text-white ${t.tile}`}>
          {icon}
        </span>
        <h3 className="m-0 text-[13px] font-semibold text-[#4b5563]">{label}</h3>
      </div>

      <p className="relative mt-4.5 text-[40px] leading-none font-bold tracking-[-0.02em] text-[#111827]">{value}</p>

      <div className="relative mt-3 flex min-h-6.5 items-center justify-between gap-2">
        <p className="text-[11px] text-[#6b7280]">for this week</p>
        {action}
      </div>
    </article>
  );
}
