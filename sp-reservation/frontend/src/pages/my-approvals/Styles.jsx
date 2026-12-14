export const FOCUS_RING =
  "focus-visible:[outline:2px_solid_#00b95c] focus-visible:[outline-offset:2px]";

const BTN_VARIANTS = {
  default: "border-[#e5e7eb] bg-white text-[#1f2937] hover:bg-[#f3f4f6]",
  approve:
    "border-[#00b95c] bg-[#00b95c] text-white hover:border-[#00a651] hover:bg-[#00a651]",
  danger: "border-[#f0b4b4] bg-white text-[#b91c1c] hover:bg-[#fef2f2]",
  dangerFill:
    "border-[#d40000] bg-[#d40000] text-white hover:border-[#b30000] hover:bg-[#b30000]",
};

export const btn = (variant = "default", small = false) =>
  "cursor-pointer rounded-[8px] border font-semibold transition-[background-color,color] duration-150 ease-[ease] " +
  "motion-reduce:transition-none disabled:pointer-events-none disabled:opacity-[0.45] " +
  (small ? "px-[12px] py-[5px] text-[11px] " : "px-[16px] py-[7px] text-[12px] ") +
  BTN_VARIANTS[variant] +
  " " +
  FOCUS_RING;