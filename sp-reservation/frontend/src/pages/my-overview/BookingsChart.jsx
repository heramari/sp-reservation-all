// BookingsChart.jsx
import { useId, useState } from "react";
import { DAYS } from "./Utils";

const CHART = { width: 700, height: 250, padL: 40, padR: 20, top: 46, bottom: 196, labelY: 226 };

// A smooth curve through the points that never overshoots the data.
function smoothPath(points) {
  return points
    .map((p, i) => {
      if (i === 0) return `M${p.x},${p.y}`;
      const prev = points[i - 1];
      const midX = (prev.x + p.x) / 2;
      return `C${midX},${prev.y} ${midX},${p.y} ${p.x},${p.y}`;
    })
    .join(" ");
}

// Weekly bookings area chart (plain SVG, no library).
// `values` is seven numbers, Monday to Sunday.
export default function BookingsChart({ values }) {
  const gradientId = useId().replace(/:/g, "");
  const [hovered, setHovered] = useState(null);

  const max = Math.max(...values, 0);
  const peak = max > 0 ? values.indexOf(max) : 0;
  const active = hovered ?? peak; // the tooltip starts on the busiest day

  const niceMax = Math.max(2, Math.ceil(max / 2) * 2);
  const ticks = [0, niceMax / 2, niceMax];

  const stepX = (CHART.width - CHART.padL - CHART.padR) / (DAYS.length - 1);
  const xFor = (i) => CHART.padL + i * stepX;
  const yFor = (v) => CHART.bottom - (v / niceMax) * (CHART.bottom - CHART.top);

  const points = values.map((v, i) => ({ x: xFor(i), y: yFor(v) }));
  const line = smoothPath(points);
  const area = `${line} L${points[points.length - 1].x},${CHART.bottom} L${points[0].x},${CHART.bottom} Z`;

  // Tooltip above the active point, kept inside the chart
  const a = points[active];
  const tipW = 96;
  const tipX = Math.min(Math.max(a.x - tipW / 2, 4), CHART.width - tipW - 4);
  const tipY = Math.max(a.y - 42, 4);
  const count = values[active];

  const summary = DAYS.map((day, i) => `${day}: ${values[i]}`).join(", ");

  return (
    <svg
      className="block h-auto w-full"
      viewBox={`0 0 ${CHART.width} ${CHART.height}`}
      role="img"
      aria-label={`Bookings per day. ${summary}`}
      onMouseLeave={() => setHovered(null)}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#00b95c" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#00b95c" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Gridlines and value labels */}
      {ticks.map((t) => (
        <g key={t}>
          <line
            className={t === 0 ? "stroke-[#d6e4da]" : "stroke-[#eaf1ec]"}
            x1={CHART.padL}
            y1={yFor(t)}
            x2={CHART.width - CHART.padR}
            y2={yFor(t)}
          />
          <text className="fill-[#9ca3af] text-[11px]" x={CHART.padL - 12} y={yFor(t) + 4} textAnchor="end">
            {t}
          </text>
        </g>
      ))}

      {/* Filled area and line */}
      <path d={area} fill={`url(#${gradientId})`} />
      <path
        className="fill-none stroke-[#00b95c] stroke-3"
        d={line}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Guide line for the active day */}
      <line
        className="stroke-[#9fd9b4]"
        x1={a.x}
        y1={a.y}
        x2={a.x}
        y2={CHART.bottom}
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />

      {/* Dots */}
      {points.map((p, i) => (
        <circle
          key={DAYS[i]}
          className={i === active ? "fill-[#00b95c] stroke-white stroke-3" : "fill-white stroke-[#00b95c] stroke-2"}
          cx={p.x}
          cy={p.y}
          r={i === active ? 7 : 4.5}
        />
      ))}

      {/* Day labels */}
      {points.map((p, i) => (
        <text
          key={DAYS[i]}
          className={i === active ? "fill-[#0b6b36] text-[12px] font-bold" : "fill-[#6b7280] text-[12px]"}
          x={p.x}
          y={CHART.labelY}
          textAnchor="middle"
        >
          {DAYS[i]}
        </text>
      ))}

      {/* Tooltip */}
      <g>
        <rect className="fill-[#0b6b36]" x={tipX} y={tipY} width={tipW} height="28" rx="9" />
        <path className="fill-[#0b6b36]" d={`M${a.x - 6},${tipY + 27} L${a.x},${tipY + 34} L${a.x + 6},${tipY + 27} Z`} />
        <text
          className="fill-white text-[12px] font-bold"
          x={tipX + tipW / 2}
          y={tipY + 18}
          textAnchor="middle"
        >
          {count} {count === 1 ? "booking" : "bookings"}
        </text>
      </g>

      {/* Invisible hover areas, one per day (the chart is also described by its label above) */}
      {points.map((p, i) => (
        <rect
          key={DAYS[i]}
          className="cursor-pointer fill-transparent"
          x={p.x - stepX / 2}
          y="0"
          width={stepX}
          height={CHART.height}
          onMouseEnter={() => setHovered(i)}
          onClick={() => setHovered(i)}
          aria-hidden="true"
        />
      ))}
    </svg>
  );
}