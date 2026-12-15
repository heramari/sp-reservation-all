// Avatar.jsx
import { useState } from "react";

export default function Avatar({ request, small = false }) {
  const [imgFailed, setImgFailed] = useState(false);

  const sizeClass = small ? "h-[30px] w-[30px] text-[11px]" : "h-[38px] w-[38px] text-[13px]";

  if (request?.profilePicture && !imgFailed) {
    return (
      <img
        className={`shrink-0 rounded-full object-cover ${sizeClass}`}
        src={request.profilePicture}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
      />
    );
  }

  const initials = `${request?.firstName?.[0] ?? ""}${request?.lastName?.[0] ?? ""}`.toUpperCase() || "?";

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-[#0284c7] font-bold text-white select-none ${sizeClass}`}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}