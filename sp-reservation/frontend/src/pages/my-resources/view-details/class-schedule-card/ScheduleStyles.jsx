export const CALENDAR_WRAPPER = [
  "[--fc-border-color:#edf1ef]",
  "[--fc-page-bg-color:#fff]",
  "[--fc-today-bg-color:#fff]",
  "[--fc-highlight-color:rgba(0,185,92,0.22)]",
  "[&_.fc_.fc-scrollgrid]:border-0",

  // Weekday headers
  "[&_.fc_.fc-col-header-cell]:bg-[#f1f5f3]",
  "[&_.fc_.fc-col-header-cell]:py-1.5",
  "[&_.fc_.fc-col-header-cell]:border-b",
  "[&_.fc_.fc-col-header-cell]:border-[#dfe7e3]",
  "[&_.fc_.fc-col-header-cell-cushion]:text-[13px]",
  "[&_.fc_.fc-col-header-cell-cushion]:font-bold",
  "[&_.fc_.fc-col-header-cell-cushion]:text-[#5d6f66]",
  "[&_.fc_.fc-col-header-cell-cushion]:no-underline",

  // Time slots
  "[&_.fc_.fc-timegrid-slot]:h-6",
  "[&_.fc_.fc-timegrid-slot]:cursor-crosshair",
  "[&_.fc_.fc-timegrid-slot:hover]:bg-[#f2fbf6]",
  "[&_.fc_.fc-timegrid-slot-label-cushion]:text-[11px]",
  "[&_.fc_.fc-timegrid-slot-label-cushion]:text-[#7b8b83]",
  "[&_.fc_.fc-timegrid-slot-label-cushion]:pr-1.5",

  // Blocks: the name sits in the middle
  "[&_.fc_.fc-timegrid-event]:rounded-lg",
  "[&_.fc_.fc-timegrid-event]:p-[2px_6px]",
  "[&_.fc_.fc-timegrid-event]:text-[12px]",
  "[&_.fc_.fc-timegrid-event]:font-bold",
  "[&_.fc_.fc-timegrid-event_.fc-event-main]:flex",
  "[&_.fc_.fc-timegrid-event_.fc-event-main]:items-center",
  "[&_.fc_.fc-timegrid-event_.fc-event-main]:justify-center",

  // Saved blocks get an amber edge, new (unsaved) blocks get a soft shadow
  "[&_.fc_.fc-timegrid-event.cs-saved]:border-l-4",
  "[&_.fc_.fc-timegrid-event.cs-new]:shadow-[0_3px_8px_rgba(0,185,92,0.32)]",
].join(" ");