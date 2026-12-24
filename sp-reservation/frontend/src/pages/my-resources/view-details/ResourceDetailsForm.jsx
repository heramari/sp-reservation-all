export default function ResourceDetailsForm({
  nameDraft,
  onNameChange,
  descriptionDraft,
  onDescriptionChange,
  hasDescription,
  stats,
  statDrafts,
  onStatChange,
  saving,
  onCancel,
  onSubmit,
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="flex min-w-0 flex-col gap-4 p-6 max-sm:p-5"
    >
      <div>
        <label className="mb-1 block text-[12px] font-medium text-[#5d6f66]">
          Name
        </label>
        <input
          type="text"
          value={nameDraft}
          onChange={(e) => onNameChange(e.target.value)}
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
            onChange={(e) => onDescriptionChange(e.target.value)}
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
                  onChange={(e) => onStatChange(k, e.target.value)}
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
          onClick={onCancel}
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
  );
}