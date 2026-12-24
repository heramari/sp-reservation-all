export const EMPTY_USER = {
  firstName: "",
  middleInitial: "",
  lastName: "",
  email: "",
  userClassification: "",
  studentId: "",
  degreeProgram: "",
  major: "",
  institution: "",
  adviserName: "",
};

export const CLASSIFICATIONS = [
  "Undergraduate Student",
  "Graduate Student",
  "Faculty",
  "Researcher",
  "Staff",
  "External User",
];

export function getFullName({ firstName = "", middleInitial = "", lastName = "" }) {
  const mi = middleInitial ? `${middleInitial.charAt(0).toUpperCase()}. ` : "";
  return `${firstName} ${mi}${lastName}`.trim();
}

export function getPossessiveBookingsTitle(user) {
  const displayName =
    user?.firstName?.trim() || user?.lastName?.trim() || "User";
  return displayName.toLowerCase().endsWith("s")
    ? `${displayName}' Bookings`
    : `${displayName}'s Bookings`;
}

export function buildProfilePayload(form) {
  return {
    firstName: (form.firstName ?? "").trim(),
    middleInitial: (form.middleInitial ?? "").trim(),
    lastName: (form.lastName ?? "").trim(),
    userClassification: form.userClassification ?? "",
    studentId: (form.studentId ?? "").trim() || null,
    degreeProgram: (form.degreeProgram ?? "").trim() || null,
    major: (form.major ?? "").trim() || null,
    institution: (form.institution ?? "").trim() || null,
    adviserName: (form.adviserName ?? "").trim() || null,
  };
}

export const formatTime = (date) =>
  date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

export const formatDate = (date) =>
  date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });