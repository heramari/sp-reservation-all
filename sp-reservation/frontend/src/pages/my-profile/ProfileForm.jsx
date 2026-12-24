// ProfileForm.jsx
import { FOCUS_RING, INPUT, SELECT, SELECT_ARROW } from "./Styles";
import { CLASSIFICATIONS } from "./Utils";

function Field({ id, label, children }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-[11px] font-semibold text-[#1f2937]">
        {label}
      </label>
      {children}
    </div>
  );
}

export default function ProfileForm({
  form,
  activeTab,
  onChange,
  onSubmit,
  saving = false,
  readOnly = false,
}) {
  const lockedClass = readOnly
    ? `${INPUT} cursor-default bg-[#f9fafb] text-[#374151]`
    : INPUT;

  const bind = (name) => ({
    id: name,
    name,
    value: form[name] ?? "",
    onChange,
    disabled: saving || readOnly,
    className: lockedClass,
  });

  return (
    <form className="px-7 pt-6 pb-5" onSubmit={onSubmit}>
      {activeTab === "personal" && (
        <div
          className="grid grid-cols-[1.4fr_1fr_1.4fr] gap-x-5.5 gap-y-4.5 max-[720px]:grid-cols-1"
          role="tabpanel"
          id="panel-personal"
          aria-labelledby="tab-personal"
        >
          <Field id="firstName" label="First Name">
            <input type="text" required={!readOnly} {...bind("firstName")} />
          </Field>
          <Field id="middleInitial" label="Middle Initial">
            <input type="text" maxLength={5} {...bind("middleInitial")} />
          </Field>
          <Field id="lastName" label="Last Name">
            <input type="text" required={!readOnly} {...bind("lastName")} />
          </Field>
          <Field id="email" label="Email">
            <input
              type="email"
              id="email"
              name="email"
              value={form.email ?? ""}
              readOnly
              className={`${INPUT} cursor-not-allowed bg-[#f3f4f6] text-[#6b7280]`}
            />
          </Field>
          <Field id="userClassification" label="User Classification">
            <select
              {...bind("userClassification")}
              className={
                readOnly
                  ? `${SELECT} cursor-default bg-[#f9fafb] text-[#374151] opacity-100`
                  : SELECT
              }
              style={SELECT_ARROW}
            >
              <option value="" disabled>
                Select classification...
              </option>
              {CLASSIFICATIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
        </div>
      )}

      {activeTab === "more" && (
        <div
          className="grid grid-cols-[1.4fr_1fr_1.4fr] gap-x-5.5 gap-y-4.5 max-[720px]:grid-cols-1"
          role="tabpanel"
          id="panel-more"
          aria-labelledby="tab-more"
        >
          <Field id="studentId" label="Student ID">
            <input type="text" {...bind("studentId")} />
          </Field>
          <Field id="degreeProgram" label="Degree Program">
            <input type="text" {...bind("degreeProgram")} />
          </Field>
          <Field id="major" label="Major">
            <input type="text" {...bind("major")} />
          </Field>
          <Field id="institution" label="Institution">
            <input type="text" {...bind("institution")} />
          </Field>
          <Field id="adviserName" label="Adviser Name">
            <input type="text" {...bind("adviserName")} />
          </Field>
        </div>
      )}

      {!readOnly && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <p className="max-w-115 text-[11px] leading-normal text-[#6b7280]">
            Your personal information stays confidential, and only admins can see
            your profile.
          </p>
          <button
            type="submit"
            disabled={saving}
            className={
              "cursor-pointer rounded-[10px] border-0 bg-[#00b95c] px-5 py-2.5 text-[13px] font-semibold text-white transition-[background-color] duration-150 ease-[ease] hover:bg-[#00a651] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none " +
              FOCUS_RING
            }
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      )}
    </form>
  );
}