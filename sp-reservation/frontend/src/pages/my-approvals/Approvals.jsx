// Approvals.jsx
import { useEffect, useMemo, useState } from "react";
import { getFullName } from "./Utils";
import ApprovalsFilterBar from "./ApprovalsFilterBar";
import PendingCard from "./PendingCard";
import ReviewedRow from "./ReviewedRow";
import MyProfile from "../my-profile/MyProfile";
import api, { getErrorMessage } from "../../api/client";

const DISAPPROVAL_REASONS = [
  "Incomplete or inaccurate profile information",
  "Duplicate registration request",
];

export default function Approvals({ onApprove, onDisapprove, onViewProfile }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("pending");
  const [viewingUser, setViewingUser] = useState(null);

  // Disapprove modal state
  const [disapproveTarget, setDisapproveTarget] = useState(null);
  const [selectedReason, setSelectedReason] = useState(DISAPPROVAL_REASONS[0]);
  const [customReason, setCustomReason] = useState("");
  const [submittingDisapprove, setSubmittingDisapprove] = useState(false);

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
          .filter(Boolean)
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

      if (approvalStatus === "approved") {
        onApprove?.(updated);
      } else if (approvalStatus === "disapproved") {
        onDisapprove?.(updated);
      }
      return true;
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update approval status."));
      return false;
    }
  };

  const handleApprove = (request) => updateApprovalStatus(request, "approved");

  const handleDisapproveClick = (request) => {
    setDisapproveTarget(request);
    setSelectedReason(DISAPPROVAL_REASONS[0]);
    setCustomReason("");
  };

  const closeDisapproveModal = () => {
    if (submittingDisapprove) return;
    setDisapproveTarget(null);
    setSelectedReason(DISAPPROVAL_REASONS[0]);
    setCustomReason("");
  };

  const handleConfirmDisapprove = async (e) => {
    e.preventDefault();
    if (!disapproveTarget) return;

    const finalReason =
      selectedReason === "__other__" ? customReason.trim() : selectedReason;
    if (!finalReason) return;

    setSubmittingDisapprove(true);
    const ok = await updateApprovalStatus(
      disapproveTarget,
      "disapproved",
      finalReason
    );
    setSubmittingDisapprove(false);

    if (ok) {
      setDisapproveTarget(null);
      setSelectedReason(DISAPPROVAL_REASONS[0]);
      setCustomReason("");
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

  const isCustomInvalid =
    selectedReason === "__other__" && !customReason.trim();

  const emptyMessage = loading
    ? "Loading registrations..."
    : query
      ? "No registrations match your search."
      : tab === "pending"
        ? "You're all caught up. No registrations need review."
        : `No ${tab} registrations.`;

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
              {emptyMessage}
            </p>
          ) : tab === "pending" ? (
            <div className="flex flex-col gap-3">
              {visible.map((request) => (
                <PendingCard
                  key={request.userId}
                  request={request}
                  onView={handleViewProfile}
                  onApprove={handleApprove}
                  onDisapprove={handleDisapproveClick}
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

      {/* Disapprove Confirmation Modal */}
      {disapproveTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="disapprove-modal-title"
          onClick={closeDisapproveModal}
        >
          <form
            onSubmit={handleConfirmDisapprove}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-xl"
          >
            <h2
              id="disapprove-modal-title"
              className="m-0 text-[16px] font-bold text-[#111827]"
            >
              Disapprove Registration
            </h2>
            <p className="mt-1.5 mb-4 text-[13px] text-[#4b5563]">
              <strong>{getFullName(disapproveTarget)}</strong> (
              {disapproveTarget.email}) will receive an email with your decision.
            </p>

            <label
              htmlFor="disapprove-reason-select"
              className="mb-1.5 block text-[12px] font-semibold text-[#374151]"
            >
              Reason for disapproval
            </label>
            <select
              id="disapprove-reason-select"
              required
              value={selectedReason}
              onChange={(e) => setSelectedReason(e.target.value)}
              className="box-border w-full rounded-lg border border-[#d1d5db] bg-white px-3 py-2 text-[13px] text-[#111827] focus:border-[#00873f] focus:ring-2 focus:ring-[#00873f]/20 focus:outline-none"
            >
              {DISAPPROVAL_REASONS.map((reason) => (
                <option key={reason} value={reason}>
                  {reason}
                </option>
              ))}
              <option value="__other__">Other (Please specify)</option>
            </select>

            {selectedReason === "__other__" && (
              <textarea
                rows={3}
                maxLength={1000}
                required
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                placeholder="Please provide a reason for disapproval"
                autoFocus
                className="mt-2.5 box-border w-full resize-none rounded-lg border border-[#d1d5db] px-3 py-2 text-[13px] text-[#111827] placeholder:text-[#9ca3af] focus:border-[#00873f] focus:ring-2 focus:ring-[#00873f]/20 focus:outline-none"
              />
            )}

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={closeDisapproveModal}
                disabled={submittingDisapprove}
                className="cursor-pointer rounded-lg border border-[#d1d5db] bg-white px-4 py-2 text-[13px] font-medium text-[#374151] transition-colors hover:bg-[#f9fafb] disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingDisapprove || isCustomInvalid}
                className="cursor-pointer rounded-lg border-0 bg-[#dc2626] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#b91c1c] disabled:opacity-60"
              >
                {submittingDisapprove ? "Sending..." : "Confirm Disapprove"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}