import { IdIcon, MailIcon } from "./Icons";
import { AVATAR, FOCUS_RING } from "./styles";
import { getFullName } from "./utils";

const TABS = [
  { id: "personal", label: "Personal Info" },
  { id: "more", label: "More" },
];

export default function ProfileHeader({ user, activeTab, onTabChange }) {
  const summary = [user.userClassification, user.degreeProgram]
    .filter(Boolean)
    .join(" • ");

  return (
    <section>
      <div className="flex items-center gap-6 px-7 pt-6 pb-5 max-[720px]:flex-col max-[720px]:items-start">
        {user.profilePicture ? (
          <img className={AVATAR} src={user.profilePicture} alt="" />
        ) : (
          <div className={AVATAR + " bg-[#d9d9d9]"} aria-hidden="true" />
        )}

        <div>
          <h2 className="m-0 text-[28px] leading-[1.15] font-bold text-black">
            {getFullName(user)}
          </h2>
          {summary && (
            <p className="mt-1.5 text-[13px] text-[#1f2937]">{summary}</p>
          )}
          <div className="mt-2 flex flex-wrap gap-x-5.5 gap-y-2 text-[12px] text-[#6b7280]">
            <span className="inline-flex items-center gap-1.5">
              <MailIcon />
              {user.email}
            </span>
            {user.studentId && (
              <span className="inline-flex items-center gap-1.5">
                <IdIcon />
                {user.studentId}
              </span>
            )}
          </div>
        </div>
      </div>

      <div
        className="flex gap-7 border-b border-[#e5e7eb] px-7"
        role="tablist"
        aria-label="Profile sections"
      >
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={activeTab === id}
            aria-controls={`panel-${id}`}
            className={
              "-mb-px cursor-pointer border-b-2 bg-transparent px-0.5 py-2.5 text-[13px] transition-[color,border-color] duration-150 ease-[ease] hover:text-[#1f2937] motion-reduce:transition-none " +
              FOCUS_RING +
              (activeTab === id
                ? " border-[#00b95c] font-semibold text-black"
                : " border-transparent text-[#6b7280]")
            }
            onClick={() => onTabChange(id)}
          >
            {label}
          </button>
        ))}
      </div>
    </section>
  );
}