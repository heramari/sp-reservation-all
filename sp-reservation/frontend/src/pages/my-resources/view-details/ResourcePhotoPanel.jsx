import { useRef } from "react";

export default function ResourcePhotoPanel({
  name,
  imageUrl,
  statusConfig,
  emptyImageLabel,
  onRemoveImage,
  removingImage,
  onUploadImage,
  uploadingImage,
}) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file && onUploadImage) onUploadImage(file);
    e.target.value = "";
  };

  return (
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
                {removingImage ? "Removing..." : "Remove Image"}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-4 text-center text-[13px] font-medium text-[#5d6f66]">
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
                {uploadingImage ? "Uploading..." : "Upload Image"}
              </button>
            </>
          )}
        </div>
      )}

      <span className="absolute top-3 left-3 z-10 flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[12px] font-bold text-[#13231c] shadow-md">
        <span className={`h-2 w-2 rounded-full ${statusConfig.dot}`} />
        {statusConfig.label}
      </span>
    </div>
  );
}