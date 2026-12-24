// Highlights.jsx
import { CARD } from "./Styles";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// Totals and a small bar per day, all worked out from the chart numbers.
// `values` is seven numbers, Monday to Sunday.
export default function Highlights({ values }) {
  const total = values.reduce((sum, v) => sum + v, 0);
  const max = Math.max(...values, 0);
  const peak = max > 0 ? values.indexOf(max) : -1;
  const average = (total / DAYS.length).toFixed(1);

  const rows = [
    { label: "Total bookings", value: total },
    { label: "Busiest day", value: peak >= 0 ? `${DAYS[peak]} (${max})` : "—" },
    // { label: "Daily average", value: average },
  ];

  return (
    <section className={`${CARD} p-5.5`}>
      <h2 className="m-0 text-[16px] font-bold text-[#0b6b36]">Highlights</h2>
      <p className="mt-0.5 text-[12px] text-[#6b7280]">How the days compare</p>

      <dl className="mt-3.5">
        {rows.map(({ label, value }) => (
          <div key={label} className="flex items-center justify-between border-b border-[#eef5f0] py-2.5">
            <dt className="text-[12px] text-[#6b7280]">{label}</dt>
            <dd className="m-0 text-[14px] font-bold text-[#111827]">{value}</dd>
          </div>
        ))}
      </dl>

      <ul className="mt-4 flex list-none flex-col gap-2.5 p-0">
        {values.map((v, i) => (
          <li key={DAYS[i]} className="flex items-center gap-2.5">
            <span className="w-7.5 text-[11px] text-[#6b7280]">{DAYS[i]}</span>
            <span className="h-2 flex-1 overflow-hidden rounded-[999px] bg-[#eef5f0]">
              <span
                className={
                  "block h-full rounded-[999px] transition-[width] duration-500 ease-[ease] motion-reduce:transition-none " +
                  (i === peak ? "bg-[#00b95c]" : "bg-[#9fd9b4]")
                }
                style={{ width: max > 0 ? `${(v / max) * 100}%` : "0%" }}
              />
            </span>
            <span className="w-4 text-right text-[11px] font-semibold text-[#374151]">{v}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}