export const CARD =
  "bg-white border border-[#e5e7eb] rounded-[10px] shadow-[0_1px_2px_rgba(0,0,0,0.04)]";

export const FOCUS_RING =
  "focus-visible:[outline:2px_solid_#00a651] focus-visible:[outline-offset:2px]";

export const SELECT_ARROW = {
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E\")",
};

export const SELECT =
  "appearance-none cursor-pointer rounded-[8px] border border-[#e5e7eb] bg-white bg-no-repeat bg-[position:right_10px_center] py-[7px] pr-[32px] pl-[12px] text-[12px] text-[#4b5563] " +
  FOCUS_RING;

export const NAV_BTN =
  "inline-flex cursor-pointer items-center gap-[8px] rounded-[8px] border border-[#e5e7eb] bg-[#f3f4f6] px-[14px] py-[8px] text-[13px] font-bold text-[#111] shadow-[0_1px_2px_rgba(0,0,0,0.12)] " +
  "[transition:background-color_0.15s_ease,transform_0.1s_ease] motion-reduce:transition-none hover:bg-[#e5e7eb] active:translate-y-[1px] " +
  FOCUS_RING;

export const CALENDAR_WRAPPER = [
  "[--fc-border-color:#dcdfe4]",
  "[--fc-today-bg-color:#f0fdf4]",
  "[--fc-highlight-color:rgba(0,166,81,0.18)]",
  "[--fc-page-bg-color:#fff]",
  "overflow-hidden rounded-[10px] border border-[#dcdfe4]",
  "[&_.fc]:m-[-1px]",
  "[&_.fc_.fc-col-header-cell-cushion]:p-[10px_4px]",
  "[&_.fc_.fc-col-header-cell-cushion]:text-[14px]",
  "[&_.fc_.fc-col-header-cell-cushion]:font-medium",
  "[&_.fc_.fc-col-header-cell-cushion]:text-[#111]",
  "[&_.fc_.fc-col-header-cell-cushion]:no-underline",
  "[&_.fc_.fc-daygrid-day-frame]:min-h-[74px]",
  "[&_.fc_.fc-daygrid-day-number]:p-[6px_8px]",
  "[&_.fc_.fc-daygrid-day-number]:text-[10px]",
  "[&_.fc_.fc-daygrid-day-number]:font-medium",
  "[&_.fc_.fc-daygrid-day-number]:text-[#374151]",
  "[&_.fc_.fc-daygrid-day-number]:no-underline",
  "[&_.fc_.fc-day-other]:bg-[#efefef]",
  "[&_.fc_.fc-day-other_.fc-daygrid-day-top]:opacity-100",
  "[&_.fc_.fc-day-other_.fc-daygrid-day-number]:text-[#9ca3af]",
  "[&_.fc_.fc-daygrid-event]:m-[1px_3px_0]",
  "[&_.fc_.fc-daygrid-event]:p-[2px_8px]",
  "[&_.fc_.fc-daygrid-event]:border-0",
  "[&_.fc_.fc-daygrid-event]:rounded-[999px]",
  "[&_.fc_.fc-daygrid-event]:text-[9px]",
  "[&_.fc_.fc-daygrid-event]:font-semibold",
  "[&_.fc_.fc-daygrid-event]:leading-[1.2]",
  "[&_.fc_.fc-daygrid-event]:cursor-pointer",
  "[&_.fc_.fc-event.event--others]:bg-[#00a651]",
  "[&_.fc_.fc-event.event--others]:text-white",
  "[&_.fc_.fc-event.event--mine]:bg-[#fbb024]",
  "[&_.fc_.fc-event.event--mine]:text-[#3d2a00]",
  "[&_.fc_.fc-event-main]:text-inherit",
].join(" ");