import { useEffect, useId, useRef, useState } from "react";
import { FOCUS_RING, INPUT, SELECT, SELECT_ARROW } from "./view-details/Styles";

const STATUS_OPTIONS = [
  { value: "available", label: "Available" },
  { value: "maintenance", label: "Maintenance" },
  { value: "unavailable", label: "Unavailable" },
];

export default function AddResourceModal({
  isOpen,
  title,
  subtitle,
  submitLabel = "Save",
  fields = [], // [{ name, label, type: "text" | "number" | "textarea", placeholder, required, min }]
  onClose,
  onSubmit,
}) {
  const formId = useId();
  const fileInputRef = useRef(null);

  const buildInitialState = () => {
    const initial = { status: "available" };
    fields.forEach((f) => {
      initial[f.name] = f.defaultValue ?? "";
    });
    return initial;
  };

  const [values, setValues] = useState(buildInitialState);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setValues(buildInitialState());
    setImageFile(null);
    setImagePreview("");
    setError("");
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFieldChange = (name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleFileSelect = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file (JPG, PNG, or WebP).");
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    for (const field of fields) {
      const val = String(values[field.name] ?? "").trim();
      if (field.required && !val) {
        setError(`${field.label} is required.`);
        return;
      }
      if (field.type === "number" && val !== "" && Number(val) < (field.min ?? 1)) {
        setError(`${field.label} must be at least ${field.min ?? 1}.`);
        return;
      }
    }

    const formatted = { status: values.status };
    fields.forEach((field) => {
      const raw = values[field.name];
      formatted[field.name] =
        field.type === "number" ? Number(raw) : String(raw ?? "").trim();
    });

    onSubmit({
      ...formatted,
      imageFile,
      imageUrl: imagePreview,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${formId}-title`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[1px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#e5e7eb] bg-white shadow-xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#e5e7eb] bg-[#f9fafb] px-6 py-4">
          <div>
            <h3
              id={`${formId}-title`}
              className="m-0 text-[18px] font-bold text-[#111]"
            >
              {title}
            </h3>
            {subtitle && (
              <p className="mt-1 mb-0 text-[12px] text-[#6b7280]">{subtitle}</p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#e5e7eb] bg-white text-[16px] font-bold text-[#4b5563] hover:bg-[#f3f4f6] ${FOCUS_RING}`}
          >
            ×
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6">
          {/* Dynamic Resource Fields */}
          {fields.map((field) => {
            const inputId = `${formId}-${field.name}`;
            return (
              <div key={field.name} className="flex flex-col gap-1.5">
                <label
                  htmlFor={inputId}
                  className="text-[12px] font-semibold text-[#1f2937]"
                >
                  {field.label}
                  {field.required && (
                    <span className="ml-0.5 text-[#d40000]">*</span>
                  )}
                </label>

                {field.type === "textarea" ? (
                  <textarea
                    id={inputId}
                    rows={3}
                    value={values[field.name]}
                    placeholder={field.placeholder}
                    onChange={(e) =>
                      handleFieldChange(field.name, e.target.value)
                    }
                    className={`${INPUT} resize-y py-2`}
                  />
                ) : (
                  <input
                    id={inputId}
                    type={field.type || "text"}
                    min={field.min}
                    value={values[field.name]}
                    placeholder={field.placeholder}
                    onChange={(e) =>
                      handleFieldChange(field.name, e.target.value)
                    }
                    className={`${INPUT} min-h-10`}
                  />
                )}
              </div>
            );
          })}

          {/* Initial Status */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${formId}-status`}
              className="text-[12px] font-semibold text-[#1f2937]"
            >
              Status
            </label>
            <select
              id={`${formId}-status`}
              value={values.status}
              onChange={(e) => handleFieldChange("status", e.target.value)}
              style={SELECT_ARROW}
              className={`${SELECT} min-h-10 w-full`}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Optional Image Upload */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[12px] font-semibold text-[#1f2937]">
              Photo (Optional)
            </span>

            {imagePreview ? (
              <div className="relative overflow-hidden rounded-xl border border-[#e5e7eb]">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="h-36 w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    setImageFile(null);
                    setImagePreview("");
                  }}
                  className="absolute top-2 right-2 cursor-pointer rounded-lg border-0 bg-black/70 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-black"
                >
                  Remove photo
                </button>
              </div>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleFileSelect(e.dataTransfer.files?.[0]);
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-5 text-center transition-colors ${
                  isDragging
                    ? "border-[#00b95c] bg-[#f0fdf4]"
                    : "border-[#d1d5db] bg-[#f9fafb] hover:border-[#00b95c]"
                }`}
              >
                <span className="text-[12px] font-semibold text-[#374151]">
                  Click to upload or drag &amp; drop an image
                </span>
                <span className="mt-0.5 text-[11px] text-[#9ca3af]">
                  JPG, PNG, or WebP
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    handleFileSelect(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </div>
            )}
          </div>

          {error && (
            <p
              role="alert"
              className="m-0 rounded-lg bg-[#fdecec] px-3 py-2 text-[12px] font-semibold text-[#a11d1d]"
            >
              {error}
            </p>
          )}

          {/* Footer Buttons */}
          <div className="mt-2 flex items-center justify-end gap-2.5 border-t border-[#f1f5f9] pt-4">
            <button
              type="button"
              onClick={onClose}
              className={`cursor-pointer rounded-lg border-0 bg-[#f3f4f6] px-4 py-2.5 text-[12px] font-bold text-[#374151] hover:bg-[#e5e7eb] ${FOCUS_RING}`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`cursor-pointer rounded-lg border-0 bg-[#00b95c] px-5 py-2.5 text-[12px] font-bold text-white transition-colors hover:bg-[#00a651] ${FOCUS_RING}`}
            >
              {submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}