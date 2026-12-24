export const FOCUS_RING =
  "focus-visible:[outline:2px_solid_#00b95c] focus-visible:[outline-offset:2px]";

export const ICON_BTN =
  "inline-flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-[8px] border-0 bg-transparent transition-[background-color] duration-150 ease-[ease] motion-reduce:transition-none " +
  FOCUS_RING;

export const TEXT_BTN =
  "cursor-pointer rounded-[8px] border-0 px-[12px] py-[6px] text-[11px] font-semibold " +
  FOCUS_RING;

export const SELECT_ARROW = {
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23111' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E\")",
};

export const TD = "border-b border-[#e5e7eb] p-[12px] align-middle";

export const OUTLINED_BTN =
  "inline-flex cursor-pointer items-center justify-center rounded-[8px] border bg-white px-4 py-2 text-[12px] font-semibold transition-colors " +
  FOCUS_RING;