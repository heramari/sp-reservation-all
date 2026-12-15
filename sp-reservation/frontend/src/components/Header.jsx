// Header.jsx
import { useEffect, useState } from "react";

const PLACEHOLDER_USER = {
  firstName: "Firstname",
  middleInitial: "M",
  lastName: "Lastname",
  email: "email@up.edu.ph",
  profilePicture: null,
};

function getFullName({ firstName = "", middleInitial = "", lastName = "" } = {}) {
  const mi = middleInitial ? `${middleInitial.charAt(0).toUpperCase()}. ` : "";
  return `${firstName} ${mi}${lastName}`.trim();
}

const AVATAR = "h-[40px] w-[40px] shrink-0 rounded-full object-cover";

export default function Header({ user = PLACEHOLDER_USER }) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [user?.profilePicture]);

  const initials =
    `${user?.firstName?.[0] ?? ""}${user?.lastName?.[0] ?? ""}`.toUpperCase() || "?";

  return (
    <header className="sticky top-0 z-30 box-border flex h-15.5 items-center justify-between bg-white pr-6 pl-7 shadow-[0_1px_4px_rgba(0,0,0,0.1)]">
      <div className="flex items-center gap-6.5">
        <img className="block h-10.5 w-auto" src="/logo.png" alt="Crop Biotech Lab logo" />
        <h1 className="m-0 text-[18px] font-bold tracking-[0.03em] text-[#111]">CROP BIOTECH LAB</h1>
      </div>

      <div className="flex items-center gap-3.5">
        <div className="flex flex-col items-end leading-[1.3]">
          <span className="text-[13px] font-semibold text-[#111]">{getFullName(user)}</span>
          <span className="text-[11px] font-normal text-[#9ca3af]">{user.email}</span>
        </div>

        {user?.profilePicture && !imgFailed ? (
          <img
            className={AVATAR}
            src={user.profilePicture}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div
            className={`${AVATAR} flex items-center justify-center bg-[#0284c7] text-[14px] font-bold text-white select-none`}
            aria-hidden="true"
          >
            {initials}
          </div>
        )}
      </div>
    </header>
  );
}