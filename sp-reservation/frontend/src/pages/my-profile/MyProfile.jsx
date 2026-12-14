import { useState } from "react";
import { PLACEHOLDER_BOOKINGS, PLACEHOLDER_USER } from "./Data";
import { CARD_SHADOW } from "./Styles";
import ProfileHeader from "./ProfileHeader";
import ProfileForm from "./ProfileForm";
import MyBookings from "./MyBookings";

export default function MyProfile({
  user = PLACEHOLDER_USER,
  bookings = PLACEHOLDER_BOOKINGS,
  onSave = (values) => console.log("Save profile:", values),
}) {
  const [savedUser, setSavedUser] = useState(user);
  const [form, setForm] = useState(user);
  const [tab, setTab] = useState("personal");

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setSavedUser(form);
    onSave(form);
  };

  return (
    <div>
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
        />
      </div>

      <MyBookings bookings={bookings} />
    </div>
  );
}