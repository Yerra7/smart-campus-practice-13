import { checkSlot } from './validate.mjs';
import { FIXED_NOW, makeRoom } from './room.mjs';

const form = document.querySelector('#checker');
const result = document.querySelector('#result');
const startField = document.querySelector('#start');
const durationField = document.querySelector('#duration');
const blockedField = document.querySelector('#blocked');

function clearResult() {
  result.className = 'result idle';
  result.querySelector('strong').textContent = 'Ready when you are';
  result.querySelector('span').textContent = 'Choose a time and check this room.';
}

form.addEventListener('input', clearResult);
form.addEventListener('change', clearResult);

form.addEventListener('submit', event => {
  event.preventDefault();
  const room = { ...makeRoom(), blocked: blockedField.checked };
  const decision = checkSlot({
    room,
    start: startField.value,
    duration: Number(durationField.value),
    now: FIXED_NOW
  });
  result.className = `result ${decision.available ? 'yes' : 'no'}`;
  const invalidRequest = ['invalid', 'duration', 'past', 'day-end'].includes(decision.code);
  result.querySelector('strong').textContent = decision.available ? 'Available' :
    invalidRequest ? 'Validation error' : 'Unavailable';
  result.querySelector('span').textContent = decision.message;
});

const runButton = document.querySelector('#run-tests');
const tableBody = document.querySelector('#at-table tbody');

const cases = [
  { row: 'T1', start: '12:15', duration: 60, blocked: false, expected: 'free' },
  { row: 'T2', start: '11:10', duration: 30, blocked: false, expected: 'overlap' },
  { row: 'T3', start: '12:15', duration: 60, blocked: true, expected: 'blocked' },
  { row: 'T4', start: '12:15', duration: 0, blocked: false, expected: 'duration' },
  { row: 'T5', start: '12:15', duration: 121, blocked: false, expected: 'duration' },
  { row: 'T6', start: '08:59', duration: 30, blocked: false, expected: 'past' },
  { row: 'T7', start: '12:00', duration: 120, blocked: false, expected: 'free' },
  { row: 'T8', start: '12:15', duration: 60, blocked: false, expected: 'unchanged' },
];

runButton.addEventListener('click', () => {
  tableBody.textContent = '';
  for (const c of cases) {
    let actual;
    if (c.row === 'T8') {
      const room = { ...makeRoom(), blocked: c.blocked };
      const before = JSON.stringify(room.bookings);
      const request = { room, start: c.start, duration: c.duration, now: FIXED_NOW };
      checkSlot(request);
      checkSlot(request);
      const after = JSON.stringify(room.bookings);
      actual = before === after ? 'unchanged' : 'changed';
    } else {
      const room = { ...makeRoom(), blocked: c.blocked };
      actual = checkSlot({ room, start: c.start, duration: c.duration, now: FIXED_NOW }).code;
    }
    const pass = actual === c.expected;
    const tr = document.createElement('tr');
    const input = `${c.start} / ${c.duration} min / ${c.blocked ? 'blocked' : 'open'}`;
    for (const value of [c.row, input, actual, c.expected, pass ? 'pass' : 'fail']) {
      const cell = document.createElement('td');
      cell.textContent = value;
      tr.appendChild(cell);
    }
    tr.lastElementChild.className = pass ? 'at-pass' : 'at-fail';
    tableBody.appendChild(tr);
  }
});
