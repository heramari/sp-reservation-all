import { getFullName } from "../my-profile/Utils";

export { getFullName };

export function filterUsers(users, query, tab) {
  const q = query.trim().toLowerCase();
  return users.filter((u) => {
    if (tab !== "all" && u.role !== tab) return false;
    if (!q) return true;
    return [getFullName(u), u.email, u.userClassification]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(q);
  });
}

export const USER_TABS = [
  { id: "all", label: "All" },
  { id: "user", label: "User" },
  { id: "faculty", label: "Faculty" },
  { id: "admin", label: "Admin" },
];

export const USER_TABLE_HEADINGS = ["Name", "Email", "Classification", "Role"];

export const USER_ROLES = [
  { value: "user", label: "User" },
  { value: "faculty", label: "Faculty" },
  { value: "admin", label: "Admin" },
];