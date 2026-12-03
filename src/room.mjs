export const FIXED_NOW = 540; // 09:00 on the fictional demo day.

export function makeRoom() {
  return {
    name: 'Library Study Room L204',
    blocked: false,
    bookings: [
      { start: 660, end: 720, label: 'Study group' },
      { start: 840, end: 900, label: 'Project meeting' }
    ]
  };
}
