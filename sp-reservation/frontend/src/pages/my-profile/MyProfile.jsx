// MyProfile.jsx
import { useEffect, useState } from "react";
import { PLACEHOLDER_USER } from "./Data";
import { CARD_SHADOW } from "./Styles";
import ProfileHeader from "./ProfileHeader";
import ProfileForm from "./ProfileForm";
import MyBookings from "./MyBookings";
import api, { getErrorMessage } from "../../api/client";

export default function MyProfile({
  user = PLACEHOLDER_USER,
  bookings: initialBookings,
  onUserUpdated,
  readOnly = false,
  backLabel = "Back",
  onBack,
}) {
  const [savedUser, setSavedUser] = useState(user);
  const [form, setForm] = useState(user);
  const [tab, setTab] = useState("personal");
  const [bookings, setBookings] = useState(initialBookings ?? []);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setSavedUser(user);
    setForm(user);
    setTab("personal");
    setError("");
    setSuccess("");
  }, [user]);

  useEffect(() => {
    if (initialBookings !== undefined) {
      setBookings(initialBookings);
      return;
    }
    if (!user?.userId) return;

    let ignore = false;
    (async () => {
      try {
        const { data } = await api.get("/bookings", {
          params: { userId: user.userId },
        });
        if (!ignore) setBookings(Array.isArray(data) ? data : []);
      } catch {
        if (!ignore) setBookings([]);
      }
    })();

    return () => {
      ignore = true;
    };
  }, [user?.userId, initialBookings]);

  const handleChange = (e) => {
    if (readOnly) return;
    setSuccess("");
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (readOnly || saving) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const { data: updated } = await api.patch("/auth/profile", {
        firstName: (form.firstName ?? "").trim(),
        middleInitial: (form.middleInitial ?? "").trim(),
        lastName: (form.lastName ?? "").trim(),
        userClassification: form.userClassification ?? "",
        studentId: (form.studentId ?? "").trim() || null,
        degreeProgram: (form.degreeProgram ?? "").trim() || null,
        major: (form.major ?? "").trim() || null,
        institution: (form.institution ?? "").trim() || null,
        adviserName: (form.adviserName ?? "").trim() || null,
      });

      setSavedUser(updated);
      setForm(updated);
      onUserUpdated?.(updated);
      setSuccess("Profile changes saved.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to save profile changes."));
    } finally {
      setSaving(false);
    }
  };

  const displayName =
    savedUser?.firstName?.trim() || savedUser?.lastName?.trim() || "User";
  const possessiveTitle = displayName.toLowerCase().endsWith("s")
    ? `${displayName}' Bookings`
    : `${displayName}'s Bookings`;

  return (
    <div>
      {onBack && (
        <div className="mb-3.5">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-[13px] font-semibold text-[#0284c7] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
          >
            <span aria-hidden="true">←</span>
            {backLabel}
          </button>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"
        >
          {error}
        </p>
      )}

      {success && (
        <p
          role="status"
          className="mb-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800"
        >
          {success}
        </p>
      )}

      <div
        className={`mb-3.5 overflow-hidden rounded-xl border border-[#e5e7eb] bg-white ${CARD_SHADOW}`}
      >
        <ProfileHeader
          user={savedUser}
          activeTab={tab}
          onTabChange={setTab}
        />
        <ProfileForm
          form={form}
          activeTab={tab}
          onChange={handleChange}
          onSubmit={handleSubmit}
          saving={saving}
          readOnly={readOnly}
        />
      </div>

      <MyBookings
        bookings={bookings}
        title={readOnly ? possessiveTitle : "My Bookings"}
        emptyMessage={readOnly ? "No bookings yet." : "You have no bookings yet."}
      />
    </div>
  );
}