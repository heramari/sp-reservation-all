// ResourceOverviewCard.jsx
import { useState } from "react";
import { CARD } from "./Styles";
import ResourcePhotoPanel from "./ResourcePhotoPanel";
import ResourceDetailsForm from "./ResourceDetailsForm";
import {
  OVERVIEW_STATUS_OPTIONS,
  buildStatDrafts,
  buildOverviewPayload,
} from "./Utils";

export default function ResourceOverviewCard({
  name,
  description,
  hasDescription = false,
  imageUrl,
  status = "available",
  stats = [],
  emptyImageLabel = "No image uploaded",
  onSaveDetails,
  onRemoveImage,
  removingImage = false,
  onUploadImage,
  uploadingImage = false,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [nameDraft, setNameDraft] = useState(name ?? "");
  const [descriptionDraft, setDescriptionDraft] = useState(description ?? "");
  const [statDrafts, setStatDrafts] = useState({});

  const currentStatus =
    OVERVIEW_STATUS_OPTIONS.find((opt) => opt.value === status) ??
    OVERVIEW_STATUS_OPTIONS[0];

  const startEditing = () => {
    setNameDraft(name ?? "");
    setDescriptionDraft(description ?? "");
    setStatDrafts(buildStatDrafts(stats));
    setIsEditing(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!onSaveDetails || saving) return;

    const payload = buildOverviewPayload({
      name,
      nameDraft,
      description,
      descriptionDraft,
      hasDescription,
      stats,
      statDrafts,
    });
    if (!payload) return;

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
        <ResourcePhotoPanel
          name={name}
          imageUrl={imageUrl}
          statusConfig={currentStatus}
          emptyImageLabel={emptyImageLabel}
          onRemoveImage={onRemoveImage}
          removingImage={removingImage}
          onUploadImage={onUploadImage}
          uploadingImage={uploadingImage}
        />

        {isEditing ? (
          <ResourceDetailsForm
            nameDraft={nameDraft}
            onNameChange={setNameDraft}
            descriptionDraft={descriptionDraft}
            onDescriptionChange={setDescriptionDraft}
            hasDescription={hasDescription}
            stats={stats}
            statDrafts={statDrafts}
            onStatChange={(k, val) =>
              setStatDrafts((prev) => ({ ...prev, [k]: val }))
            }
            saving={saving}
            onCancel={() => setIsEditing(false)}
            onSubmit={handleSave}
          />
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