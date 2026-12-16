// ScheduleUpload.jsx
import { useRef, useState } from "react";
import { FOCUS_RING } from "../Styles";
import { Icon, ICONS } from "./Icon";
import api, { getErrorMessage } from "../../../../api/client";

export default function ScheduleUpload({
  roomId,
  onParsedBlocks,
  onUploadScheduleFile,
}) {
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef(null);

  const chooseFile = (nextFile) => {
    if (!nextFile) return;

    if (!nextFile.type.startsWith("image/")) {
      setFile(null);
      setUploadError("Choose an image file, such as a JPG or PNG.");
      return;
    }

    setFile(nextFile);
    setUploadError("");
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    chooseFile(event.dataTransfer.files?.[0]);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!file || uploading) return;

    setUploading(true);
    setUploadError("");

    try {
      const form = new FormData();
      form.append("file", file);

      const { data } = await api.post("/class-schedules/parse-image", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      onParsedBlocks?.(data.blocks || []);
      onUploadScheduleFile?.({ roomId, imageFile: file });
      setFile(null);
    } catch (err) {
      setUploadError(
        getErrorMessage(err, "Could not read a schedule from that image.")
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6">
      <div className="mx-auto flex w-full max-w-140 flex-col gap-4">
        <div
          className={
            "flex flex-col items-center gap-2.5 rounded-[14px] border-2 border-dashed px-5 py-9 text-center text-sm " +
            (isDragging ? "border-[#00b95c] bg-[#e8f7ef]" : "border-[#b9c9c1]")
          }
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setIsDragging(false);
            }
          }}
          onDrop={handleDrop}
        >
          <span className="text-[#00b95c]">
            <Icon path={ICONS.upload} size={36} />
          </span>
          <span>Drag and drop your schedule image here, or</span>
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current.click()}
            className={
              "min-h-9.5 cursor-pointer rounded-[10px] border border-[#00b95c] bg-[#00b95c] px-4 text-[13px] font-bold text-white hover:bg-[#00a651] disabled:opacity-50 " +
              FOCUS_RING
            }
          >
            Browse files
          </button>
          <span className="text-xs text-[#5d6f66]">
            Image files only (JPG, PNG, WEBP)
          </span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(event) => {
              chooseFile(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </div>

        {uploadError && (
          <p
            role="alert"
            className="m-0 rounded-[10px] bg-[#fdecec] px-3.5 py-2.5 text-[13px] font-semibold text-[#a11d1d]"
          >
            {uploadError}
          </p>
        )}

        {file && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#dfe7e3] py-2.5 pr-3 pl-4 text-[13px] wrap-anywhere">
            <span>{file.name}</span>
            <button
              type="button"
              disabled={uploading}
              onClick={() => setFile(null)}
              className={
                "min-h-9.5 cursor-pointer rounded-[10px] border border-[#cbd8d1] bg-white px-4 text-[13px] font-bold text-[#13231c] disabled:opacity-50 " +
                FOCUS_RING
              }
            >
              Remove
            </button>
          </div>
        )}

        <button
          type="submit"
          disabled={!file || uploading}
          className={
            "min-h-13 w-full cursor-pointer rounded-xl border-0 bg-[#00b95c] px-5 text-sm font-bold text-white hover:bg-[#00a651] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-[#00b95c] " +
            FOCUS_RING
          }
        >
          {uploading ? "Reading schedule..." : "Upload Schedule"}
        </button>
      </div>
    </form>
  );
}