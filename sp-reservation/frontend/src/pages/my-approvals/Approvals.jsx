import { useMemo, useState } from "react";
import { PLACEHOLDER_REQUESTS } from "./Data";
import { getFullName } from "./Utils";
import ApprovalsFilterBar from "./ApprovalsFilterBar";
import PendingCard from "./PendingCard";
import ReviewedRow from "./ReviewedRow";

export default function Approvals({
  requests: initialRequests = PLACEHOLDER_REQUESTS,
  onApprove = (user) => console.log("Approve:", user.userId),
  onDisapprove = (user) => console.log("Disapprove:", user.userId),
  onViewProfile = (user) => console.log("View profile:", user.userId),
}) {
  const [requests, setRequests] = useState(initialRequests);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("pending");

  const pendingCount = requests.filter(
    (r) => r.approvalStatus === "pending"
  ).length;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return requests
      .filter((r) => {
        if (r.approvalStatus !== tab) return false;
        if (!q) return true;
        return [
          getFullName(r),
          r.email,
          r.studentId,
          r.degreeProgram,
          r.institution,
        ]
          .join(" ")
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) =>
        tab === "pending"
          ? a.createdAt - b.createdAt
          : b.createdAt - a.createdAt
      );
  }, [requests, query, tab]);

  const setStatus = (userId, approvalStatus) =>
    setRequests((prev) =>
      prev.map((r) => (r.userId === userId ? { ...r, approvalStatus } : r))
    );

  const handleApprove = (request) => {
    setStatus(request.userId, "approved");
    onApprove(request);
  };

  const handleDisapprove = (request) => {
    setStatus(request.userId, "disapproved");
    onDisapprove(request);
  };

  const emptyMessage = query
    ? "No registrations match your search."
    : tab === "pending"
      ? "You're all caught up. No registrations need review."
      : `No ${tab} registrations.`;

  return (
    <div>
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
              {emptyMessage}
            </p>
          ) : tab === "pending" ? (
            <div className="flex flex-col gap-3">
              {visible.map((request) => (
                <PendingCard
                  key={request.userId}
                  request={request}
                  onView={onViewProfile}
                  onApprove={handleApprove}
                  onDisapprove={handleDisapprove}
                />
              ))}
            </div>
          ) : (
            <ul className="m-0 list-none rounded-[10px] border border-[#e5e7eb] p-0">
              {visible.map((request) => (
                <ReviewedRow
                  key={request.userId}
                  request={request}
                  onView={onViewProfile}
                />
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}