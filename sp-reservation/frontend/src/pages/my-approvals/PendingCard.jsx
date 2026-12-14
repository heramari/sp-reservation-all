import { useState } from "react";
import Avatar from "./Avatar";
import { btn } from "./Styles";
import { daysWaiting, formatDateTime, getFullName, once, timeAgo } from "./Utils";

const LATE_AFTER_DAYS = 3;

export default function PendingCard({
  request,
  onView,
  onApprove,
  onDisapprove,
}) {
  const [confirming, setConfirming] = useState(false);

  const name = getFullName(request);
  const days = daysWaiting(request.createdAt);
  const isLate = days >= LATE_AFTER_DAYS;
  const subline = [request.email, request.userClassification]
    .filter(Boolean)
    .join(" • ");

  return (
    <article className="rounded-[10px] border border-[#e5e7eb] bg-white px-4.5 py-4">
      <div className="flex items-center gap-3">
        <Avatar request={request} />

        <div className="min-w-0 flex-1">
          <h3 className="m-0 text-[14px] font-bold text-black">{name}</h3>
          <p className="mt-0.5 truncate text-[11px] text-[#6b7280]">{subline}</p>
        </div>

        <span
          className={
            "shrink-0 text-[11px] " +
            (isLate
              ? "rounded-[999px] bg-[#fff4d6] px-2.5 py-0.75 font-semibold text-[#7a4b00]"
              : "text-[#6b7280]")
          }
          title={`Submitted ${formatDateTime(request.createdAt)}`}
        >
          {isLate
            ? `Waiting ${days} days`
            : `Submitted ${timeAgo(request.createdAt)}`}
        </span>
      </div>

      <dl className="mt-3.5 grid grid-cols-[1fr_1.7fr_1.4fr_1.3fr] gap-x-6 gap-y-3 border-t border-[#f1f5f9] pt-3.5 max-[860px]:grid-cols-2">
        <div>
          <dt className="text-[11px] text-[#6b7280]">Student number</dt>
          <dd className="mt-0.75 text-[12px] font-medium text-[#1f2937]">
            {request.studentId || "—"}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-[#6b7280]">Degree program</dt>
          <dd className="mt-0.75 text-[12px] font-medium text-[#1f2937]">
            {request.degreeProgram || "—"}
            {request.major && (
              <span className="mt-0.5 block text-[11px] font-normal text-[#6b7280]">
                Major: {request.major}
              </span>
            )}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-[#6b7280]">Institution</dt>
          <dd className="mt-0.75 text-[12px] font-medium text-[#1f2937]">
            {request.institution || "—"}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-[#6b7280]">Adviser</dt>
          <dd className="mt-0.75 text-[12px] font-medium text-[#1f2937]">
            {request.adviserName || "—"}
          </dd>
        </div>
      </dl>

      <div className="mt-3.5 flex flex-wrap items-center justify-end gap-2">
        {confirming ? (
          <div
            className="flex flex-wrap items-center justify-end gap-2"
            role="group"
            aria-label={`Confirm disapproving ${name}`}
          >
            <span className="mr-1 text-[12px] font-semibold text-[#991b1b]">
              Disapprove this registration?
            </span>
            <button
              type="button"
              className={btn()}
              onClick={() => setConfirming(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className={btn("dangerFill")}
              onClick={once(() => onDisapprove(request))}
            >
              Yes, disapprove
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              className={btn()}
              onClick={() => onView(request)}
              aria-label={`View profile of ${name}`}
            >
              View profile
            </button>
            <button
              type="button"
              className={btn("danger")}
              onClick={once(() => setConfirming(true))}
              aria-label={`Disapprove ${name}`}
            >
              Disapprove
            </button>
            <button
              type="button"
              className={btn("approve")}
              onClick={once(() => onApprove(request))}
              aria-label={`Approve ${name}`}
            >
              Approve
            </button>
          </>
        )}
      </div>
    </article>
  );
}