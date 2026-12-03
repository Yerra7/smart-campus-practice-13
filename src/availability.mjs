function isValidBooking(booking) {
  return booking != null &&
    Number.isInteger(booking.start) &&
    Number.isInteger(booking.end) &&
    booking.start >= 0 &&
    booking.end <= 1440 &&
    booking.start < booking.end;
}

/** A pure decision: no DOM access, storage, or changes to the room object. */
export function decideAvailability({ room, start, end, now }) {
  if (![start, end, now].every(Number.isInteger) || now < 0 || now > 1439 || start < 0 || end > 1440) {
    return { available: false, code: 'invalid', message: 'Enter whole minutes between 0 and 1440.' };
  }
  if (start >= end) {
    return { available: false, code: 'order', message: 'The end must be later than the start.' };
  }
  if (start < now) {
    return { available: false, code: 'past', message: 'Choose a start at or after the fixed current time.' };
  }
  if (end - start > 120) {
    return { available: false, code: 'duration', message: 'A visit can last at most 120 minutes.' };
  }
  if (!room || room.blocked) {
    return { available: false, code: 'blocked', message: 'This room is temporarily blocked.' };
  }
  if (!Array.isArray(room.bookings) || !Array.from(room.bookings).every(isValidBooking)) {
    return { available: false, code: 'invalid-room', message: 'Room schedule is unavailable.' };
  }
  if (room.bookings.some(booking => start < booking.end && booking.start < end)) {
    return { available: false, code: 'overlap', message: 'That time crosses an existing booking.' };
  }
  return { available: true, code: 'free', message: 'This time is free. You can choose it.' };
}

export function asClock(minutes) {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
}
