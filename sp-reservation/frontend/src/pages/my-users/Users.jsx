import { useMemo, useState } from "react";
import { PLACEHOLDER_USERS } from "./Data";
import UsersFilterBar from "./UsersFilterBar";
import UsersTable from "./UsersTable";

function getFullName({ firstName, middleInitial, lastName }) {
  const mi = middleInitial ? `${middleInitial.charAt(0).toUpperCase()}. ` : "";
  return `${firstName} ${mi}${lastName}`;
}

export default function Users({
  users: initialUsers = PLACEHOLDER_USERS,
  onChangeRole = (userId, role) => console.log("Change role:", userId, role),
  onDeleteUser = (user) => console.log("Delete user:", user.userId),
  onViewUser = (user) => console.log("View user:", user.userId),
}) {
  const [users, setUsers] = useState(initialUsers);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("all");

  const visibleUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (tab !== "all" && u.role !== tab) return false;
      if (!q) return true;
      return [getFullName(u), u.email, u.userClassification]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [users, query, tab]);

  const handleRoleChange = (userId, role) => {
    setUsers((prev) =>
      prev.map((u) => (u.userId === userId ? { ...u, role } : u))
    );
    onChangeRole(userId, role);
  };

  const handleDelete = (user) => {
    setUsers((prev) => prev.filter((u) => u.userId !== user.userId));
    onDeleteUser(user);
  };

  return (
    <div>
      <section className="rounded-xl border border-[#e5e7eb] bg-white px-6 pt-5.5 pb-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <UsersFilterBar
          query={query}
          onQueryChange={setQuery}
          activeTab={tab}
          onTabChange={setTab}
        />

        <UsersTable
          users={visibleUsers}
          getFullName={getFullName}
          onChangeRole={handleRoleChange}
          onDeleteUser={handleDelete}
          onViewUser={onViewUser}
        />
      </section>
    </div>
  );
}