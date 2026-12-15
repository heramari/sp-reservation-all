// FillProfileInfo.jsx
import { useId, useState } from "react";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "focus-visible:outline-[#00A651]";

const INPUT =
  "box-border h-11 w-full rounded-xl border border-[#C7E3D4] " +
  "bg-white/95 px-3.5 text-sm text-[#0A5C32] " +
  "placeholder:text-[#7DA690] transition-colors " +
  "focus:border-[#00A651] focus:bg-white focus:outline-2 focus:outline-offset-0 " +
  "focus:outline-[#00A651]/20";

const CLASSIFICATIONS = [
  "Undergraduate Student",
  "Graduate Student",
  "Faculty",
  "Staff/Researcher",
  "External / Guest",
];

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function FillProfileInfo({ user = {}, onCompleted, onLogout }) {
  const id = useId();

  const [firstName, setFirstName] = useState(user.firstName || "");
  const [middleInitial, setMiddleInitial] = useState(user.middleInitial || "");
  const [lastName, setLastName] = useState(user.lastName || "");
  const [userClassification, setUserClassification] = useState(
    user.userClassification || ""
  );
  const [studentNumber, setStudentNumber] = useState(user.studentId || "");
  const [degreeProgram, setDegreeProgram] = useState(user.degreeProgram || "");
  const [major, setMajor] = useState(user.major || "");
  const [institution, setInstitution] = useState(user.institution || "");
  const [adviserName, setAdviserName] = useState(user.adviserName || "");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch(`${API_URL}/auth/complete-profile`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.trim(),
          middleInitial: middleInitial.trim(),
          lastName: lastName.trim(),
          userClassification,
          studentId: studentNumber.trim() || null,
          degreeProgram: degreeProgram.trim() || null,
          major: major.trim() || null,
          institution: institution.trim() || null,
          adviserName: adviserName.trim() || null,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data?.detail?.message || data?.detail || "Failed to save profile."
        );
      }

      onCompleted?.(data);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-b from-[#D7EFFB] via-[#E9F7EF] to-white px-5 py-10 text-[#0A5C32]">
      {/* Soft top glow matching Login.jsx */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 left-1/2 h-105 w-210 -translate-x-1/2 rounded-full bg-linear-to-r from-[#008ED6]/15 via-[#68C143]/12 to-[#00A651]/15 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-xl">
        <header className="mb-6 text-center">
          <h1 className="m-0 text-[30px] leading-tight font-bold tracking-[-0.04em] text-[#4B4742] sm:text-[36px]">
            ABTLab
            <span className="text-[#00A651]">Reserve</span>
          </h1>
          <p className="mt-1 mb-0 text-sm text-[#2F6F4E]">
            Complete your profile to request laboratory access
          </p>
        </header>

        <section
          aria-labelledby={`${id}-profile-heading`}
          className="rounded-3xl border border-white/95 bg-linear-to-b from-[#E5F4FC] via-[#F4FBF7] to-white p-7 text-[#0A5C32] shadow-[0_20px_50px_rgba(0,142,214,0.10)] backdrop-blur-sm sm:p-9"
        >
          <h2
            id={`${id}-profile-heading`}
            className="mt-0 mb-1 text-lg font-bold text-[#0A5C32]"
          >
            Personal &amp; Academic Information
          </h2>
          <p className="mt-0 mb-6 text-xs text-[#2F6F4E]">
            This information will appear on your My Profile page and will be
            reviewed by the lab administrator.
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Name Row */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
              <div className="flex flex-col gap-1.5 sm:col-span-5">
                <label
                  htmlFor={`${id}-firstName`}
                  className="text-xs font-semibold text-[#0A5C32]"
                >
                  First Name <span className="text-[#d40000]">*</span>
                </label>
                <input
                  id={`${id}-firstName`}
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Juan"
                  className={INPUT}
                />
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label
                  htmlFor={`${id}-middleInitial`}
                  className="text-xs font-semibold text-[#0A5C32]"
                >
                  M.I.
                </label>
                <input
                  id={`${id}-middleInitial`}
                  type="text"
                  maxLength={5}
                  value={middleInitial}
                  onChange={(e) => setMiddleInitial(e.target.value)}
                  placeholder="D."
                  className={`${INPUT} text-center`}
                />
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-5">
                <label
                  htmlFor={`${id}-lastName`}
                  className="text-xs font-semibold text-[#0A5C32]"
                >
                  Last Name <span className="text-[#d40000]">*</span>
                </label>
                <input
                  id={`${id}-lastName`}
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Dela Cruz"
                  className={INPUT}
                />
              </div>
            </div>

            {/* Email (Read-only from Google) */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`${id}-email`}
                className="text-xs font-semibold text-[#0A5C32]"
              >
                Email
              </label>
              <input
                id={`${id}-email`}
                type="email"
                value={user.email || ""}
                readOnly
                className={`${INPUT} cursor-not-allowed bg-[#EEF6F2] text-[#4D8568]`}
              />
            </div>

            {/* User Classification & Student Number */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor={`${id}-classification`}
                  className="text-xs font-semibold text-[#0A5C32]"
                >
                  User Classification <span className="text-[#d40000]">*</span>
                </label>
                <select
                  id={`${id}-classification`}
                  required
                  value={userClassification}
                  onChange={(e) => setUserClassification(e.target.value)}
                  className={INPUT}
                >
                  <option value="" disabled>
                    Select classification...
                  </option>
                  {CLASSIFICATIONS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor={`${id}-studentNumber`}
                  className="text-xs font-semibold text-[#0A5C32]"
                >
                  Student Number{" "}
                  <span className="font-normal text-[#4D8568]">(Optional)</span>
                </label>
                <input
                  id={`${id}-studentNumber`}
                  type="text"
                  value={studentNumber}
                  onChange={(e) => setStudentNumber(e.target.value)}
                  placeholder="e.g., 202X-XXXXX"
                  className={INPUT}
                />
              </div>
            </div>

            {/* Degree Program & Major */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor={`${id}-degreeProgram`}
                  className="text-xs font-semibold text-[#0A5C32]"
                >
                  Degree Program{" "}
                  <span className="font-normal text-[#4D8568]">(Optional)</span>
                </label>
                <input
                  id={`${id}-degreeProgram`}
                  type="text"
                  value={degreeProgram}
                  onChange={(e) => setDegreeProgram(e.target.value)}
                  placeholder="e.g., BS Biology"
                  className={INPUT}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor={`${id}-major`}
                  className="text-xs font-semibold text-[#0A5C32]"
                >
                  Major{" "}
                  <span className="font-normal text-[#4D8568]">(Optional)</span>
                </label>
                <input
                  id={`${id}-major`}
                  type="text"
                  value={major}
                  onChange={(e) => setMajor(e.target.value)}
                  placeholder="e.g., Microbiology"
                  className={INPUT}
                />
              </div>
            </div>

            {/* Institution & Adviser Name */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor={`${id}-institution`}
                  className="text-xs font-semibold text-[#0A5C32]"
                >
                  Institution{" "}
                  <span className="font-normal text-[#4D8568]">(Optional)</span>
                </label>
                <input
                  id={`${id}-institution`}
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="e.g., Institute of Crop Science"
                  className={INPUT}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor={`${id}-adviserName`}
                  className="text-xs font-semibold text-[#0A5C32]"
                >
                  Adviser Name{" "}
                  <span className="font-normal text-[#4D8568]">(Optional)</span>
                </label>
                <input
                  id={`${id}-adviserName`}
                  type="text"
                  value={adviserName}
                  onChange={(e) => setAdviserName(e.target.value)}
                  placeholder="e.g., John Edward Felipe"
                  className={INPUT}
                />
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="m-0 rounded-xl border border-[#f3cdcd] bg-[#fff2f2] px-4 py-3 text-sm font-medium text-[#9c2626]"
              >
                {error}
              </p>
            )}

            <div className="mt-2 flex items-center justify-between gap-3">
              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  disabled={submitting}
                  className={
                    "inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-[#C7E3D4] " +
                    "bg-white px-4 text-sm font-semibold text-[#2F6F4E] " +
                    "hover:bg-[#F2FBF6] disabled:cursor-not-allowed disabled:opacity-60 " +
                    FOCUS_RING
                  }
                >
                  <span aria-hidden="true">←</span>
                  Back
                </button>
              )}

              <button
                type="submit"
                disabled={submitting}
                className={
                  "ml-auto h-11 flex-1 cursor-pointer rounded-xl border-0 " +
                  "bg-[#00A651] px-6 text-sm font-bold text-white " +
                  "shadow-[0_6px_18px_rgba(0,166,81,0.24)] " +
                  "transition-colors hover:bg-[#008F46] " +
                  "disabled:cursor-not-allowed disabled:opacity-60 " +
                  FOCUS_RING
                }
              >
                {submitting ? "Submitting…" : "Submit Profile for Approval"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}