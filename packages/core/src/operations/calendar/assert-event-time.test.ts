import { expect, test } from 'vitest';

import { assertEventTime } from './assert-event-time';

test.each([
  ['2026-12-10T10:00+09:00', '2026-12-10T11:00+09:00'],
  ['2026-12-10T01:00:00Z', '2026-12-10T02:00:00Z'],
  ['2026-12-10T10:00:00.000+09:00', '2026-12-10T11:00:00.000+09:00'],
])('accepts %s to %s for a timed event', (start, end) => {
  expect(() => assertEventTime(start, end, false)).not.toThrow();
});

test('accepts February 29 in a leap year for a whole-day event', () => {
  expect(() => assertEventTime('2028-02-29+09:00', '2028-03-01+09:00', true)).not.toThrow();
});

test.each([
  ['2027-02-29T10:00:00+09:00', '2027-02-29T11:00:00+09:00', false],
  ['2027-01-28T24:00:00+09:00', '2027-01-29T01:00:00+09:00', false],
  ['2027-01-26T10:00:00+25:00', '2027-01-26T11:00:00+25:00', false],
  ['2027-02-29+09:00', '2027-03-01+09:00', true],
  ['2027-04-31+09:00', '2027-05-01+09:00', true],
  ['2027-01-26+25:00', '2027-01-27+25:00', true],
  ['2026-12-10T10:00:00', '2026-12-10T11:00:00', false],
  ['2026-12-10', '2026-12-11', true],
  ['2026-12-10T00:00:00+09:00', '2026-12-11T00:00:00+09:00', true],
])('rejects %s to %s when wholeDayFlag is %s', (start, end, wholeDayFlag) => {
  expect(() => assertEventTime(start, end, wholeDayFlag)).toThrow('pass startDate and endDate as');
});
