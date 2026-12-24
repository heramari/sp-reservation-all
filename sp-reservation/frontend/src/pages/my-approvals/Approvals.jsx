// Approvals.jsx
import { useEffect, useMemo, useState } from "react";
import { filterAndSortRequests, getEmptyMessage } from "./Utils";
import ApprovalsFilterBar from "./ApprovalsFilterBar";
import PendingCard from "./PendingCard";
import ReviewedRow from "./ReviewedRow";
import DisapproveModal from "./DisapproveModal";
import MyProfile from "../my-profile/MyProfile";
import api, { getErrorMessage } from "../../api/client";

export default function Approvals({ onApprove, onDisapprove, onViewProfile }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("pending");
  const [viewingUser, setViewingUser] = useState(null);
  const [disapproveTarget, setDisapproveTarget] = useState(null);

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const { data } = await api.get("/users");
        if (!ignore) {
          const list = Array.isArray(data) ? data : [];
          setRequests(list.filter((u) => u.approvalStatus !== "incomplete"));
        }
      } catch (err) {
        if (!ignore) {
          setError(getErrorMessage(err, "Failed to load registrations."));
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => {
      ignore = true;
    };
  }, []);

  const pendingCount = requests.filter(
    (r) => r.approvalStatus === "pending"
  ).length;

  const visible = useMemo(
    () => filterAndSortRequests(requests, tab, query),
    [requests, query, tab]
  );

  const updateApprovalStatus = async (request, approvalStatus, reason = "") => {
    setError("");
    try {
      const payload = { approvalStatus };
      if (approvalStatus === "disapproved" && reason.trim()) {
        payload.reason = reason.trim();
      }

      const { data: updated } = await api.patch(
        `/users/${request.userId}/approval`,
        payload
      );

      setRequests((prev) =>
        prev.map((r) => (r.userId === updated.userId ? updated : r))
      );

      if (approvalStatus === "approved") onApprove?.(updated);
      if (approvalStatus === "disapproved") onDisapprove?.(updated);
      return true;
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update approval status."));
      return false;
    }
  };

  const handleViewProfile = (request) => {
    setViewingUser(request);
    onViewProfile?.(request);
  };

  if (viewingUser) {
    return (
      <MyProfile
        user={viewingUser}
        readOnly
        backLabel="Back to Approvals"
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

      <section className="rounded-xl border border-[#e5e7eb] bg-white px-6 pt-5.5 pb-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <ApprovalsFilterBar
          query={query}
          onQueryChange={setQuery}
          activeTab={tab}
          onTabChange={setTab}
          pendingCount={pendingCount}
        />

        <div className="mt-4.5">
          {visible.length === 0 ? (
            <p className="my-7 text-center text-[13px] text-[#6b7280]">
              {getEmptyMessage(loading, query, tab)}
            </p>
          ) : tab === "pending" ? (
            <div className="flex flex-col gap-3">
              {visible.map((request) => (
                <PendingCard
                  key={request.userId}
                  request={request}
                  onView={handleViewProfile}
                  onApprove={(req) => updateApprovalStatus(req, "approved")}
                  onDisapprove={setDisapproveTarget}
                />
              ))}
            </div>
          ) : (
            <ul className="m-0 list-none rounded-[10px] border border-[#e5e7eb] p-0">
              {visible.map((request) => (
                <ReviewedRow
                  key={request.userId}
                  request={request}
                  onView={handleViewProfile}
                />
              ))}
            </ul>
          )}
        </div>
      </section>

      <DisapproveModal
        target={disapproveTarget}
        onClose={() => setDisapproveTarget(null)}
        onConfirm={(req, reason) =>
          updateApprovalStatus(req, "disapproved", reason)
        }
      />
    </div>
  );
}