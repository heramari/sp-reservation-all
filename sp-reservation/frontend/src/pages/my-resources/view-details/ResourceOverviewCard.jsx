import { CARD } from "./Styles";

const STATUS_OPTIONS = [
  { value: "available", label: "Available", dot: "bg-[#00b95c]" },
  { value: "maintenance", label: "Maintenance", dot: "bg-[#f5a800]" },
  { value: "unavailable", label: "Unavailable", dot: "bg-[#dc2626]" },
];

export default function ResourceOverviewCard({
  name,
  description,
  imageUrl,
  status = "available",
  stats = [], // e.g. [{ label: "Location", value: "Rm 134" }, { label: "Capacity", value: 20 }]
  emptyImageLabel = "No image uploaded",
}) {
  const current =
    STATUS_OPTIONS.find((option) => option.value === status) ??
    STATUS_OPTIONS[0];

  return (
    <section className={`${CARD} overflow-hidden`}>
      <div className="grid grid-cols-[340px_1fr] max-md:grid-cols-1">
        {/* Photo with status badge */}
        <div className="relative min-h-64 bg-[#f1f5f3]">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={name}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-[13px] font-medium text-[#5d6f66]">
              <svg
                width="40"
                height="40"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 4h18v16H3zM3 17l5-5 4 4 3-3 6 6M15.5 9h.01" />
              </svg>
              {emptyImageLabel}
            </div>
          )}

          <span className="absolute top-3 left-3 flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[12px] font-bold text-[#13231c] shadow-md">
            <span className={`h-2 w-2 rounded-full ${current.dot}`} />
            {current.label}
          </span>
        </div>

        {/* Details */}
        <div className="flex min-w-0 flex-col gap-5 p-6 max-sm:p-5">
          <div>
            <h2 className="m-0 text-[24px] font-bold text-[#13231c]">{name}</h2>
            {description && (
              <p className="mt-1.5 mb-0 text-[14px] leading-relaxed text-[#5d6f66]">
                {description}
              </p>
            )}
          </div>

          {stats.length > 0 && (
            <dl className="m-0 grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-3">
              {stats.map(({ label, value }) => (
                <div
                  key={label}
                  className="rounded-xl border border-[#dfe7e3] bg-[#f6faf8] px-4 py-3"
                >
                  <dt className="text-[12px] font-medium text-[#5d6f66]">
                    {label}
                  </dt>
                  <dd className="m-0 mt-1 text-[18px] font-bold text-[#13231c]">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          )}

        </div>
      </div>
    </section>
  );
}
