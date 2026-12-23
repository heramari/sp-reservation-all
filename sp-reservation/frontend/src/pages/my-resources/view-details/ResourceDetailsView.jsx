//ResourceDetailsView.jsx

import { FOCUS_RING } from "./Styles";
import ResourceOverviewCard from "./ResourceOverviewCard";
import ResourceAvailabilityCard from "./ResourceAvailabilityCard";
import StatusChangeCard from "./StatusChangeCard";
import DangerZoneCard from "./DangerZoneCard";

export default function ResourceDetailsView({
  backLabel,
  onBack,
  role = "user",
  // Overview props
  name,
  description,
  hasDescription = false,
  imageUrl,
  status,
  stats = [],
  emptyImageLabel,
  onSaveDetails,
  onStatusChange,
  onRemoveImage,
  removingImage = false,
  onUploadImage,
  uploadingImage = false,
  // Availability props
  availabilityTitle,
  resourceNoun,
  bookings = [],
  onBookNow,
  // Admin-only extras
  extraAdminSection = null,
  deleteTitle,
  deleteDescription,
  onDelete,
}) {
  const isAdmin = role === "admin";

  return (
    <div className="flex flex-col gap-4">
      <div>
        <button
          type="button"
          onClick={onBack}
          className={`inline-flex cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-[13px] font-semibold text-[#0284c7] hover:underline ${FOCUS_RING}`}
        >
          <span aria-hidden="true">←</span>
          {backLabel}
        </button>
      </div>

      <ResourceOverviewCard
        name={name}
        description={description}
        hasDescription={hasDescription}
        imageUrl={imageUrl}
        status={status}
        stats={stats}
        emptyImageLabel={emptyImageLabel}
        onSaveDetails={isAdmin ? onSaveDetails : undefined}
        onRemoveImage={isAdmin ? onRemoveImage : undefined}
        removingImage={removingImage}
        onUploadImage={isAdmin ? onUploadImage : undefined}
        uploadingImage={uploadingImage}
      />

      <ResourceAvailabilityCard
        title={availabilityTitle}
        resourceName={name}
        resourceNoun={resourceNoun}
        bookings={bookings}
        onBookNow={onBookNow}
      />

      {isAdmin && (
        <>
          {extraAdminSection}

          <StatusChangeCard
            key={name}
            resourceName={name}
            resourceNoun={resourceNoun}
            status={status}
            isAdmin={isAdmin}
            onStatusChange={onStatusChange}
          />

          <DangerZoneCard
            title={deleteTitle}
            description={deleteDescription}
            onDelete={onDelete}
          />
        </>
      )}
    </div>
  );
}