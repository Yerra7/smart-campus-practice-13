import test from 'node:test';
import assert from 'node:assert/strict';
import { decideAvailability, asClock } from '../src/availability.mjs';
import { FIXED_NOW, makeRoom } from '../src/room.mjs';

const decide = (start, end, room = makeRoom(), now = FIXED_NOW) =>
  decideAvailability({ room, start, end, now });

const cases = [
  ['equal times', 720, 720, 'order'],
  ['reversed interval', 780, 720, 'order'],
  ['past start', 539, 570, 'past'],
  ['starts at fixed now', 540, 570, 'free'],
  ['exactly 120 minutes', 900, 1020, 'free'],
  ['121 minutes', 900, 1021, 'duration'],
  ['one minute overlap', 719, 750, 'overlap'],
  ['inside a booking', 670, 700, 'overlap'],
  ['touches start of booking', 630, 660, 'free'],
  ['touches end of booking', 720, 750, 'free'],
  ['touches second booking', 900, 960, 'free'],
  ['gap between bookings', 720, 840, 'free'],
  ['noninteger start', 720.5, 750, 'invalid'],
  ['noninteger end', 720, 750.5, 'invalid'],
  ['end after midnight boundary', 1439, 1441, 'invalid'],
  ['valid midnight boundary', 1439, 1440, 'free'],
  ['invalid numeric input', NaN, 750, 'invalid'],
];

for (const [name, start, end, expected] of cases) {
  test(name, () => assert.equal(decide(start, end).code, expected));
}

test('blocked room is rejected', () => {
  const room = makeRoom(); room.blocked = true;
  assert.equal(decide(720, 750, room).code, 'blocked');
});
test('booking data stays unchanged after accepted and rejected checks', () => {
  const room = makeRoom();
  const before = JSON.stringify(room);
  decide(720, 750, room);
  decide(670, 700, room);
  assert.equal(JSON.stringify(room), before);
});
test('a new fixture is independent', () => {
  const one = makeRoom(); one.bookings.push({ start: 900, end: 960 });
  assert.equal(makeRoom().bookings.length, 2);
});
test('clock display includes 24:00 endpoint', () => assert.equal(asClock(1440), '24:00'));

const invalidSchedules = [
  ['non-array schedule', null],
  ['null entry', [null]],
  ['missing endpoint', [{ start: 720 }]],
  ['string endpoint', [{ start: '720', end: 780 }]],
  ['zero-length entry', [{ start: 750, end: 750 }]],
  ['reversed entry', [{ start: 780, end: 720 }]],
  ['entry before midnight', [{ start: -1, end: 1 }]],
  ['entry after midnight', [{ start: 1439, end: 1441 }]],
  ['sparse schedule', Array(1)],
];

for (const [name, bookings] of invalidSchedules) {
  test(`fails closed for ${name}`, () => {
    const decision = decide(720, 750, { blocked: false, bookings });
    assert.equal(decision.available, false);
    assert.equal(decision.code, 'invalid-room');
  });
}
