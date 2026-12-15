// Users.jsx
import { useEffect, useMemo, useState } from "react";
import UsersFilterBar from "./UsersFilterBar";
import UsersTable from "./UsersTable";
import MyProfile from "../my-profile/MyProfile";
import api, { getErrorMessage } from "../../api/client";

function getFullName({ firstName = "", middleInitial = "", lastName = "" } = {}) {
  const mi = middleInitial ? `${middleInitial.charAt(0).toUpperCase()}. ` : "";
  return `${firstName} ${mi}${lastName}`.trim();
}

export default function Users({ onChangeRole, onDeleteUser, onViewUser }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("all");
  const [viewingUser, setViewingUser] = useState(null);

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const { data } = await api.get("/users");
        if (!ignore) {
          const list = Array.isArray(data) ? data : [];
          setUsers(list.filter((u) => u.approvalStatus === "approved"));
        }
      } catch (err) {
        if (!ignore) {
          setError(getErrorMessage(err, "Failed to load users."));
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => {
      ignore = true;
    };
  }, []);

  const visibleUsers = useMemo(() => {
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
  }, [users, query, tab]);

  const handleRoleChange = async (userId, role) => {
    setError("");
    const previous = users;
    setUsers((prev) =>
      prev.map((u) => (u.userId === userId ? { ...u, role } : u))
    );

    try {
      const { data: updated } = await api.patch(`/users/${userId}/role`, {
        role,
      });
      setUsers((prev) =>
        prev.map((u) => (u.userId === updated.userId ? updated : u))
      );
      onChangeRole?.(userId, role);
    } catch (err) {
      setUsers(previous);
      setError(getErrorMessage(err, "Failed to update role."));
    }
  };

  const handleDelete = async (user) => {
    setError("");
    const previous = users;
    setUsers((prev) => prev.filter((u) => u.userId !== user.userId));

    try {
      await api.delete(`/users/${user.userId}`);
      onDeleteUser?.(user);
    } catch (err) {
      setUsers(previous);
      setError(getErrorMessage(err, "Failed to delete user."));
    }
  };

  const handleView = (user) => {
    setViewingUser(user);
    onViewUser?.(user);
  };

  if (viewingUser) {
    return (
      <MyProfile
        user={viewingUser}
        readOnly
        backLabel="Back to Users"
        onBack={() => setViewingUser(null)}
      />
    );
  }

  return (
    <div>
      {error && (
        <p
          role="alert"
          className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
        >
          {error}
        </p>
      )}

      <section className="rounded-xl border border-[#e5e7eb] bg-white px-6 pt-5.5 pb-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <UsersFilterBar
          query={query}
          onQueryChange={setQuery}
          activeTab={tab}
          onTabChange={setTab}
        />

        {loading ? (
          <p className="my-7 text-center text-[13px] text-[#6b7280]">
            Loading users...
          </p>
        ) : (
          <UsersTable
            users={visibleUsers}
            getFullName={getFullName}
            onChangeRole={handleRoleChange}
            onDeleteUser={handleDelete}
            onViewUser={handleView}
          />
        )}
      </section>
    </div>
  );
}