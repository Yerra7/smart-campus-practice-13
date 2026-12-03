import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkSlot } from '../src/validate.mjs';
import { FIXED_NOW, makeRoom } from '../src/room.mjs';

const cases = JSON.parse(readFileSync(new URL('./assignment06-cases.json', import.meta.url), 'utf8'));
for (const [id, start, duration, blocked, expected] of cases) {
  test('Assignment 06 ' + id, () => {
    const room = { ...makeRoom(), blocked };
    const before = JSON.stringify(room.bookings);
    const request = { room, start, duration, now: FIXED_NOW };
    const actual = checkSlot(request);
    if (id === 'T8') {
      assert.deepEqual(checkSlot(request), actual);
      assert.equal(JSON.stringify(room.bookings), before);
    } else {
      assert.equal(actual.code, expected);
      assert.equal(actual.available, expected === 'free');import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkSlot } from '../src/validate.mjs';
import { FIXED_NOW, makeRoom } from '../src/room.mjs';

const cases = JSON.parse(readFileSync(new URL('./assignment06-cases.json', import.meta.url), 'utf8'));
for (const [id, start, duration, blocked, expected] of cases) {
  test('Assignment 06 ' + id, () => {
    const room = { ...makeRoom(), blocked };
    const before = JSON.stringify(room.bookings);
    const request = { room, start, duration, now: FIXED_NOW };
    const actual = checkSlot(request);
    if (id === 'T8') {
      assert.deepEqual(checkSlot(request), actual);
      assert.equal(JSON.stringify(room.bookings), before);
    } else {
      assert.equal(actual.code, expected);
      assert.equal(actual.available, expected === 'free');
      assert.ok(actual.message);
    }
  });
}
test('midnight reason code agrees with Appsmith', () => {
  assert.equal(checkSlot({room:makeRoom(), start:'23:59', duration:2, now:FIXED_NOW}).code,'day-end');
});
test('exactly 09:00 is rejected and invalid time has its own reason', () => {
  for (const [start, expected] of [['09:00','past'],['25:00','invalid']]) {
    assert.equal(checkSlot({room:makeRoom(), start, duration:60, now:FIXED_NOW}).code,expected);
  }
});

      assert.ok(actual.message);
    }
  });
}
test('midnight reason code agrees with Appsmith', () => {
  assert.equal(checkSlot({room:makeRoom(), start:'23:59', duration:2, now:FIXED_NOW}).code,'day-end');
});
test('exactly 09:00 is rejected and invalid time has its own reason', () => {
  for (const [start, expected] of [['09:00','past'],['25:00','invalid']]) {
    assert.equal(checkSlot({room:makeRoom(), start, duration:60, now:FIXED_NOW}).code,expected);
  }
});
