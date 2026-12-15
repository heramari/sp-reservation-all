import { useRef, useState } from "react";
import { CARD } from "./Styles";

const STATUS_OPTIONS = [
  { value: "available", label: "Available", dot: "bg-[#00b95c]" },
  { value: "maintenance", label: "Maintenance", dot: "bg-[#f5a800]" },
  { value: "unavailable", label: "Unavailable", dot: "bg-[#dc2626]" },
];

export default function ResourceOverviewCard({
  name,
  description,
  hasDescription = false,
  imageUrl,
  status = "available",
  stats = [], // e.g. [{ key: "location", label: "Location", value: "Rm 134", type: "text" }]
  emptyImageLabel = "No image uploaded",
  onSaveDetails, // Admin-only callback: ({ name, description?, [stat.key]: value }) => Promise<void>
  onRemoveImage,
  removingImage = false,
  onUploadImage,
  uploadingImage = false,
}) {
  const fileInputRef = useRef(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [nameDraft, setNameDraft] = useState(name ?? "");
  const [descriptionDraft, setDescriptionDraft] = useState(description ?? "");
  const [statDrafts, setStatDrafts] = useState({});

  const current =
    STATUS_OPTIONS.find((option) => option.value === status) ??
    STATUS_OPTIONS[0];

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file && onUploadImage) {
      onUploadImage(file);
    }
    e.target.value = "";
  };

  const startEditing = () => {
    setNameDraft(name ?? "");
    setDescriptionDraft(description ?? "");
    const initialStats = {};
    stats.forEach((stat, idx) => {
      const k = stat.key ?? idx;
      initialStats[k] = String(stat.value ?? "");
    });
    setStatDrafts(initialStats);
    setIsEditing(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!onSaveDetails || saving) return;

    const trimmedName = nameDraft.trim();
    if (!trimmedName) return;

    const payload = {};
    if (trimmedName !== name) {
      payload.name = trimmedName;
    }

    if (hasDescription) {
      const trimmedDesc = descriptionDraft.trim();
      if (trimmedDesc !== (description ?? "").trim()) {
        payload.description = trimmedDesc;
      }
    }

    for (let i = 0; i < stats.length; i++) {
      const stat = stats[i];
      if (!stat.key) continue;
      const raw = statDrafts[stat.key] ?? "";
      const parsed = stat.type === "number" ? Number(raw) : raw.trim();

      if (stat.type === "number") {
        if (!Number.isFinite(parsed) || parsed < (stat.min ?? 1)) return;
      } else if (!parsed) {
        return;
      }

      if (parsed !== stat.value) {
        payload[stat.key] = parsed;
      }
    }

    if (Object.keys(payload).length === 0) {
      setIsEditing(false);
      return;
    }

    setSaving(true);
    try {
      await onSaveDetails(payload);
      setIsEditing(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className={`${CARD} overflow-hidden`}>
      <div className="grid grid-cols-[340px_1fr] max-md:grid-cols-1">
        {/* Photo with status badge */}
        <div className="group relative min-h-64 bg-[#f1f5f3]">
          {imageUrl ? (
            <>
              <img
                src={imageUrl}
                alt={name}
                className="absolute inset-0 h-full w-full object-cover"
              />

              {onRemoveImage && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  <button
                    type="button"
                    onClick={onRemoveImage}
                    disabled={removingImage}
                    className="flex cursor-pointer items-center gap-2 rounded-lg bg-[#dc2626] px-4 py-2 text-[13px] font-semibold text-white shadow-md transition hover:bg-[#b91c1c] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                    {removingImage ? "Removing..." : "Remove Image"}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-4 text-center text-[13px] font-medium text-[#5d6f66]">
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
              <span>{emptyImageLabel}</span>

              {onUploadImage && (
                <>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingImage}
                    className="mt-1 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#00a854] px-3.5 py-2 text-[12px] font-semibold text-white shadow-sm transition hover:bg-[#008f47] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" />
                    </svg>
                    {uploadingImage ? "Uploading..." : "Upload Image"}
                  </button>
                </>
              )}
            </div>
          )}

          <span className="absolute top-3 left-3 z-10 flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[12px] font-bold text-[#13231c] shadow-md">
            <span className={`h-2 w-2 rounded-full ${current.dot}`} />
            {current.label}
          </span>
        </div>

        {/* Details */}
        {isEditing ? (
          <form
            onSubmit={handleSave}
            className="flex min-w-0 flex-col gap-4 p-6 max-sm:p-5"
          >
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#5d6f66]">
                Name
              </label>
              <input
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                disabled={saving}
                autoFocus
                required
                className="w-full rounded-lg border border-[#b9c9c1] bg-white px-3 py-2 text-[18px] font-bold text-[#13231c] outline-none focus:border-[#00a854]"
              />
            </div>

            {hasDescription && (
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#5d6f66]">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={descriptionDraft}
                  onChange={(e) => setDescriptionDraft(e.target.value)}
                  disabled={saving}
                  placeholder="Enter a brief description..."
                  className="w-full resize-y rounded-lg border border-[#b9c9c1] bg-white px-3 py-2 text-[14px] leading-relaxed text-[#13231c] outline-none focus:border-[#00a854]"
                />
              </div>
            )}

            {stats.length > 0 && (
              <div className="grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-3">
                {stats.map((stat, idx) => {
                  const k = stat.key ?? idx;
                  return (
                    <div
                      key={stat.label}
                      className="rounded-xl border border-[#dfe7e3] bg-[#f6faf8] px-4 py-3"
                    >
                      <label className="block text-[12px] font-medium text-[#5d6f66]">
                        {stat.label}
                      </label>
                      <input
                        type={stat.type || "text"}
                        min={stat.min}
                        max={stat.max}
                        value={statDrafts[k] ?? ""}
                        onChange={(e) =>
                          setStatDrafts((prev) => ({
                            ...prev,
                            [k]: e.target.value,
                          }))
                        }
                        disabled={saving || !stat.key}
                        required
                        className="mt-1.5 w-full rounded-lg border border-[#b9c9c1] bg-white px-2.5 py-1.5 text-[15px] font-semibold text-[#13231c] outline-none focus:border-[#00a854]"
                      />
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                disabled={saving}
                className="cursor-pointer rounded-lg border border-[#d0dcd6] bg-white px-4 py-1.5 text-[13px] font-semibold text-[#5d6f66] hover:bg-[#f1f5f3] disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="cursor-pointer rounded-lg border-0 bg-[#00a854] px-4 py-1.5 text-[13px] font-semibold text-white hover:bg-[#008f47] disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex min-w-0 flex-col gap-5 p-6 max-sm:p-5">
            <div>
              <div className="flex items-start justify-between gap-3">
                <h2 className="m-0 text-[24px] font-bold text-[#13231c]">
                  {name}
                </h2>

                {onSaveDetails && (
                  <button
                    type="button"
                    onClick={startEditing}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#d0dcd6] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#13231c] shadow-2xs transition hover:bg-[#f6faf8]"
                  >
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                    </svg>
                    Edit
                  </button>
                )}
              </div>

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
        )}
      </div>
    </section>
  );
}