import Avatar from "./Avatar";
import { btn } from "./Styles";
import { formatDate, getFullName } from "./Utils";

export default function ReviewedRow({ request, onView }) {
  const name = getFullName(request);
  const subline = [request.email, request.userClassification]
    .filter(Boolean)
    .join(" • ");

  return (
    <li className="flex items-center gap-3.5 border-t border-[#e5e7eb] px-4 py-2.5 first:border-t-0 max-[860px]:flex-wrap">
      <Avatar request={request} small />

      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-[13px] font-semibold text-[#1f2937]">{name}</span>
        <span className="truncate text-[11px] text-[#6b7280]">{subline}</span>
      </div>

      <span className="shrink-0 text-[11px] text-[#6b7280]">
        Submitted {formatDate(request.createdAt)}
      </span>

      <button
        type="button"
        className={btn("default", true)}
        onClick={() => onView(request)}
        aria-label={`View profile of ${name}`}
      >
        View profile
      </button>
    </li>
  );
}