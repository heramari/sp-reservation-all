// UserTableRow.jsx
import { useState } from "react";
import { FOCUS_RING, SELECT_ARROW, TD } from "./Styles";

const ROLES = [
  { value: "user", label: "User" },
  { value: "faculty", label: "Faculty" },
  { value: "admin", label: "Admin" },
];

const OUTLINED_BTN =
  "inline-flex cursor-pointer items-center justify-center rounded-[8px] border bg-white px-4 py-2 text-[12px] font-semibold transition-colors " +
  FOCUS_RING;

export default function UserTableRow({
  user,
  fullName,
  onChangeRole,
  onDelete,
  onView,
}) {
  const [confirming, setConfirming] = useState(false);

  return (
    <tr>
      <td className={TD + " font-semibold"}>{fullName}</td>
      <td className={TD}>{user.email}</td>
      <td className={TD}>{user.userClassification}</td>
      <td className={TD}>
        <select
          className={
            "min-w-26 cursor-pointer appearance-none rounded-lg border border-[#e5e7eb] bg-white bg-no-repeat bg-position-[right_8px_center] py-1.5 pr-7 pl-2.5 text-[12px] text-[#1f2937] " +
            FOCUS_RING
          }
          style={SELECT_ARROW}
          value={user.role}
          onChange={(e) => onChangeRole(user.userId, e.target.value)}
          aria-label={`Role for ${fullName}`}
        >
          {ROLES.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      </td>
      <td className={TD + " w-64"}>
        <div className="flex min-w-60 items-center justify-end gap-2 whitespace-nowrap">
          {confirming ? (
            <>
              <span className="text-[11px] font-medium text-[#6b7280]">
                Delete user?
              </span>
              <button
                type="button"
                className={
                  OUTLINED_BTN +
                  " border-[#e5e7eb] text-[#374151] hover:bg-[#f9fafb]"
                }
                onClick={() => setConfirming(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className={
                  OUTLINED_BTN +
                  " border-[#b42323] !bg-[#b42323] text-white hover:!bg-[#991b1b]"
                }
                onClick={() => onDelete(user)}
              >
                Confirm
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className={
                  OUTLINED_BTN +
                  " border-[#e5e7eb] text-[#1f2937] hover:bg-[#f9fafb]"
                }
                onClick={() => onView(user)}
                aria-label={`View profile of ${fullName}`}
              >
                View profile
              </button>
              <button
                type="button"
                className={
                  OUTLINED_BTN +
                  " border-[#f0b8b8] text-[#b42323] hover:bg-[#fef2f2]"
                }
                onClick={() => setConfirming(true)}
                aria-label={`Delete ${fullName}`}
              >
                Delete
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
}