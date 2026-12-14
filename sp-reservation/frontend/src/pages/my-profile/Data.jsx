export const PLACEHOLDER_USER = {
  firstName: "Firstname",
  middleInitial: "M",
  lastName: "Lastname",
  email: "email@up.edu.ph",
  profilePicture: null,
  userClassification: "Undergraduate Student",
  studentId: "2023-12345",
  degreeProgram: "BS Agricultural Biotechnology",
  major: "",
  institution: "University of the Philippines",
  adviserName: "",
};

export const PLACEHOLDER_BOOKINGS = [
  {
    reservationId: "b1",
    roomName: "Molecular Biology Lab",
    startDateTime: new Date(2026, 11, 22, 10, 0),
    endDateTime: new Date(2026, 11, 22, 13, 0),
    equipment: [
      { equipmentName: "PCR Machine", quantity: 1 },
      { equipmentName: "Centrifuge", quantity: 2 },
    ],
  },
  {
    reservationId: "b2",
    roomName: "Tissue Culture Room",
    startDateTime: new Date(2026, 11, 23, 13, 0),
    endDateTime: new Date(2026, 11, 23, 15, 0),
    equipment: [],
  },
];

export const CLASSIFICATIONS = [
  "Undergraduate Student",
  "Graduate Student",
  "Faculty",
  "Staff/Researcher",
  "External User",
  "Other",
];