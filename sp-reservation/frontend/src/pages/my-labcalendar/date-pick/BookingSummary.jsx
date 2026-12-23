import { CARD, FOCUS_RING } from "../Styles";
import { formatLongDate } from "./Utils";

function SummaryRow({ label, children }) {
  return (
    <div className="flex flex-col gap-1 border-b border-slate-200 py-3 last:border-b-0">
      <dt className="text-xs font-medium text-slate-500">{label}</dt>
      <dd className="m-0 wrap-break-word text-sm font-semibold text-slate-800">
        {children}
      </dd>
    </div>
  );
}

function formatMinutes(totalMinutes) {
  if (typeof totalMinutes !== "number" || Number.isNaN(totalMinutes)) {
    return "";
  }
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const hour24 = Math.floor(normalized / 60);
  const mins = normalized % 60;
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${String(mins).padStart(2, "0")} ${period}`;
}

function formatDuration(startMinutes, endMinutes) {
  const diff = endMinutes - startMinutes;
  if (diff <= 0) return "";
  if (diff === 30) return "30 mins";
  const hours = diff / 60;
  return Number.isInteger(hours)
    ? `${hours} ${hours === 1 ? "hour" : "hours"}`
    : `${hours} hours`;
}

export default function BookingSummary({
  dates,
  activity,
  roomName,
  startHour,
  endHour,
  startMinutes: startMinutesProp,
  endMinutes: endMinutesProp,
  selectedEquipment,
  purpose,
  error,
  submitting = false,
  onCancel,
}) {
  const resolvedStartMinutes =
    typeof startMinutesProp === "number" && !Number.isNaN(startMinutesProp)
      ? startMinutesProp
      : typeof startHour === "number" && !Number.isNaN(startHour)
        ? startHour * 60
        : null;

  const resolvedEndMinutes =
    typeof endMinutesProp === "number" && !Number.isNaN(endMinutesProp)
      ? endMinutesProp
      : typeof endHour === "number" && !Number.isNaN(endHour)
        ? endHour * 60
        : null;

  const hasTimeSelection =
    resolvedStartMinutes !== null &&
    resolvedEndMinutes !== null &&
    resolvedEndMinutes > resolvedStartMinutes;

  const hasManyDates = dates.length > 1;
  const durationLabel = hasTimeSelection
    ? formatDuration(resolvedStartMinutes, resolvedEndMinutes)
    : "";

  return (
    <aside
      aria-labelledby="booking-summary-heading"
      className={`${CARD} p-6 lg:sticky lg:top-6 max-sm:p-5`}
    >
      <h2
        id="booking-summary-heading"
        className="m-0 text-lg font-bold text-slate-900"
      >
        Booking summary
      </h2>

      <p className="mb-4 mt-1 text-sm text-slate-600">
        Review your details before confirming.
      </p>

      <dl className="m-0">
        <SummaryRow label={hasManyDates ? `Dates (${dates.length})` : "Date"}>
          <ul className="m-0 max-h-40 list-none space-y-1 overflow-y-auto p-0">
            {dates.map((date) => (
              <li key={date.toDateString()}>{formatLongDate(date)}</li>
            ))}
          </ul>
        </SummaryRow>

        <SummaryRow label="Lab activity">
          {activity || "Not selected"}
        </SummaryRow>

        <SummaryRow label="Room">{roomName || "Not selected"}</SummaryRow>

        <SummaryRow label={hasManyDates ? "Time (each day)" : "Time"}>
          {hasTimeSelection ? (
            <>
              {formatMinutes(resolvedStartMinutes)} –{" "}
              {formatMinutes(resolvedEndMinutes)}
              {durationLabel && (
                <span className="mt-1 block text-xs font-normal text-slate-600">
                  {durationLabel}
                </span>
              )}
            </>
          ) : (
            <span className="font-normal text-slate-500">Select a time</span>
          )}
        </SummaryRow>

        <SummaryRow label="Equipment">
          {selectedEquipment.length > 0 ? (
            <ul className="m-0 list-none space-y-1 p-0">
              {selectedEquipment.map((item) => (
                <li
                  key={item.equipmentId}
                  className="flex justify-between gap-3"
                >
                  <span>{item.equipmentName}</span>
                  <span className="shrink-0 text-slate-600">
                    × {item.quantity}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <span className="font-normal text-slate-500">None selected</span>
          )}
        </SummaryRow>

        <SummaryRow label="Purpose">
          {purpose.trim() ? (
            <span className="whitespace-pre-wrap font-normal">
              {purpose.trim()}
            </span>
          ) : (
            <span className="font-normal text-slate-500">No details added</span>
          )}
        </SummaryRow>
      </dl>

      {error && (
        <p
          role="alert"
          className="mb-0 mt-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className={
          "mt-5 min-h-11 w-full cursor-pointer rounded-lg border-0 " +
          "bg-green-700 px-5 py-3 text-sm font-bold text-white " +
          "transition-colors hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60 " +
          FOCUS_RING
        }
      >
        {submitting
          ? "Confirming..."
          : hasManyDates
            ? `Confirm ${dates.length} Bookings`
            : "Confirm Booking"}
      </button>

      <button
        type="button"
        disabled={submitting}
        onClick={onCancel}
        className={
          "mt-2 min-h-11 w-full cursor-pointer rounded-lg border-0 " +
          "bg-transparent px-5 py-3 text-sm font-semibold text-slate-600 " +
          "transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 " +
          FOCUS_RING
        }
      >
        Cancel
      </button>
    </aside>
  );
}