export const PLACEHOLDER_USER_ID = "u-1";

export function buildPlaceholderEvents() {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();

  return [
    {
      id: "r1",
      start: new Date(y, m, 22, 10, 0),
      end: new Date(y, m, 22, 13, 0),
      extendedProps: {
        userId: "u-2",
        ownerName: "Doe",
        room: "Room 101",
        equipment: "Microscope",
      },
    },
    {
      id: "r2",
      start: new Date(y, m, 23, 13, 0),
      end: new Date(y, m, 23, 15, 0),
      extendedProps: {
        userId: PLACEHOLDER_USER_ID,
        ownerName: "Doe",
        room: "Room 102",
        equipment: "Centrifuge",
      },
    },
  ];
}

export const PLACEHOLDER_EVENTS = buildPlaceholderEvents();