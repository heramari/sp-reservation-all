export const FOCUS_RING =
  "focus-visible:[outline:2px_solid_#00b95c] focus-visible:[outline-offset:-2px]";

export const CARD_SHADOW = "shadow-[0_1px_2px_rgba(0,0,0,0.04)]";

export const AVATAR = "h-[84px] w-[84px] shrink-0 rounded-full object-cover";

const INPUT_BASE =
  "box-border w-full rounded-[8px] border border-[#e5e7eb] bg-white py-[9px] text-[13px] text-[#1f2937] shadow-[0_1px_2px_rgba(0,0,0,0.05)] " +
  FOCUS_RING;

export const INPUT = INPUT_BASE + " px-[12px]";

export const SELECT =
  INPUT_BASE +
  " cursor-pointer appearance-none bg-no-repeat bg-[position:right_12px_center] pr-[32px] pl-[12px]";

export const SELECT_ARROW = {
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E\")",
};

export const TH =
  "py-[8px] pr-[12px] pl-0 text-left text-[11px] font-semibold text-[#6b7280]";

export const TD = "border-t border-[#f1f5f9] py-[10px] pr-[12px] pl-0 align-top";