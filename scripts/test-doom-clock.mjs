import assert from 'node:assert/strict';
import { countdownTarget, clockParts } from '../js/doom-clock.js';

const ist = (value) => Date.parse(value + '+05:30');
const slots = ['22:15', '12:30', '13:15'];
const target = (date) => countdownTarget(ist(date), '2026-12-17', slots);
assert.deepEqual(target('2026-10-23T08:35:55'), { at: ist('2026-12-17T00:00:00'), demo: false });
assert.deepEqual(clockParts(ist('2026-10-23T08:35:55'), ist('2026-12-18T00:00:00')), [1, 24, 15, 24, 5]);
assert.deepEqual(clockParts(ist('2027-01-31T08:00:00'), ist('2027-02-28T08:00:00')), [1, 0, 0, 0, 0]);
assert.deepEqual(target('2026-12-17T12:30:00'), { at: ist('2026-12-17T13:15:00'), demo: true });
assert.deepEqual(target('2026-12-31T23:30:00'), { at: ist('2027-01-01T12:30:00'), demo: true });
assert.deepEqual(clockParts(1000, 1000), [0, 0, 0, 0, 0]);
console.log('Passed countdown, release, month-end, showtime and IST rollover cases.');
