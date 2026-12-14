export const CARD =
  "bg-white border border-[#e5e7eb] rounded-[12px] shadow-[0_1px_2px_rgba(0,0,0,0.04)]";

export const FOCUS_RING =
  "focus-visible:[outline:2px_solid_#00b95c] focus-visible:[outline-offset:2px]";

export const SELECT_ARROW = {
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E\")",
};

export const SELECT =
  "appearance-none cursor-pointer rounded-[8px] border border-[#e5e7eb] bg-white bg-no-repeat bg-[position:right_10px_center] py-[7px] pr-[32px] pl-[12px] text-[12px] text-[#1f2937] " +
  FOCUS_RING;

export const INPUT =
  "box-border w-full rounded-[8px] border border-[#e5e7eb] bg-white px-[12px] py-[7px] text-[12px] text-[#1f2937] placeholder:text-[#9ca3af] " +
  FOCUS_RING;