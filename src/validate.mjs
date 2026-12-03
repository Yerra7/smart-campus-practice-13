import { decideAvailability } from './availability.mjs';

const HHMM = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function toMinutes(hhmm) {
  if (typeof hhmm !== 'string' || !HHMM.test(hhmm)) return null;
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

/** Pure wrapper: parse HH:MM + whole duration, then call the frozen engine. */
export function checkSlot({ room, start, duration, now }) {
  const startMinutes = toMinutes(start);
  if (startMinutes === null) {
    return { available: false, code: 'invalid', message: 'Start must be a valid 24-hour HH:MM time.' };
  }
  if (!Number.isInteger(duration) || duration < 1 || duration > 120) {
    return { available: false, code: 'duration', message: Number.isInteger(duration) && duration > 120
      ? `${duration} minutes exceeds the 120-minute limit. Enter 120 minutes or less.`
      : 'Duration must be a whole number from 1 to 120 minutes.' };
  }
  if (startMinutes <= now) {
    return { available: false, code: 'past', message: 'Start must be strictly after the fixed current time of 09:00.' };
  }
  const end = startMinutes + duration;
  if (end > 1440) {
    return { available: false, code: 'day-end', message: 'The visit must end by midnight (24:00).' };
  }
  return decideAvailability({ room, start: startMinutes, end, now });
}
