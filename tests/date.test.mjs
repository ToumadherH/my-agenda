import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatLocalDate,
  parseLocalDate,
  getTodayLocalDateString,
  getTimeOfDayGreeting,
  addDays,
  addMonths,
  getWeekDaysForDate,
  formatDisplayDate,
  getCalendarMonthGrid,
} from '../utils/date.ts';

test('formatLocalDate formats local dates correctly without timezone shift', () => {
  const d = new Date(2026, 10, 22); // Nov 22, 2026
  assert.equal(formatLocalDate(d), '2026-11-22');

  const dJan1 = new Date(2026, 0, 1);
  assert.equal(formatLocalDate(dJan1), '2026-01-01');

  const dDec31 = new Date(2026, 11, 31);
  assert.equal(formatLocalDate(dDec31), '2026-12-31');
});

test('parseLocalDate parses YYYY-MM-DD correctly and preserves date components', () => {
  const parsed = parseLocalDate('2026-11-22');
  assert.equal(parsed.getFullYear(), 2026);
  assert.equal(parsed.getMonth(), 10);
  assert.equal(parsed.getDate(), 22);
  assert.equal(formatLocalDate(parsed), '2026-11-22');
});

test('addDays calculates forward and backward shifts correctly', () => {
  assert.equal(addDays('2026-11-22', 1), '2026-11-23');
  assert.equal(addDays('2026-11-22', -1), '2026-11-21');
  assert.equal(addDays('2026-11-22', 7), '2026-11-29');
  assert.equal(addDays('2026-11-22', -7), '2026-11-15');
  // Month boundary
  assert.equal(addDays('2026-11-30', 1), '2026-12-01');
  assert.equal(addDays('2026-12-01', -1), '2026-11-30');
});

test('addMonths adds and subtracts months safely', () => {
  const nov = new Date(2026, 10, 1, 12, 0, 0);
  const dec = addMonths(nov, 1);
  assert.equal(dec.getMonth(), 11);
  assert.equal(dec.getFullYear(), 2026);

  const oct = addMonths(nov, -1);
  assert.equal(oct.getMonth(), 9);
  assert.equal(oct.getFullYear(), 2026);
});

test('getTimeOfDayGreeting strictly adheres to required hourly ranges', () => {
  // 05:00–11:59: Good morning
  const d5am = new Date(2026, 10, 22, 5, 0, 0);
  assert.equal(getTimeOfDayGreeting(d5am), 'Good morning');
  const d8am = new Date(2026, 10, 22, 8, 30, 0);
  assert.equal(getTimeOfDayGreeting(d8am), 'Good morning');
  const d1159am = new Date(2026, 10, 22, 11, 59, 59);
  assert.equal(getTimeOfDayGreeting(d1159am), 'Good morning');

  // 12:00–17:59: Good afternoon
  const d12pm = new Date(2026, 10, 22, 12, 0, 0);
  assert.equal(getTimeOfDayGreeting(d12pm), 'Good afternoon');
  const d3pm = new Date(2026, 10, 22, 15, 15, 0);
  assert.equal(getTimeOfDayGreeting(d3pm), 'Good afternoon');
  const d559pm = new Date(2026, 10, 22, 17, 59, 59);
  assert.equal(getTimeOfDayGreeting(d559pm), 'Good afternoon');

  // 18:00–04:59: Good evening
  const d6pm = new Date(2026, 10, 22, 18, 0, 0);
  assert.equal(getTimeOfDayGreeting(d6pm), 'Good evening');
  const d11pm = new Date(2026, 10, 22, 23, 30, 0);
  assert.equal(getTimeOfDayGreeting(d11pm), 'Good evening');
  const dMidnight = new Date(2026, 10, 22, 0, 0, 0);
  assert.equal(getTimeOfDayGreeting(dMidnight), 'Good evening');
  const d459am = new Date(2026, 10, 22, 4, 59, 59);
  assert.equal(getTimeOfDayGreeting(d459am), 'Good evening');
});

test('getWeekDaysForDate returns 7 consecutive days containing center date', () => {
  const days = getWeekDaysForDate('2026-11-22');
  assert.equal(days.length, 7);
  // Nov 22, 2026 is a Sunday, so Monday is Nov 16
  assert.equal(days[0].iso, '2026-11-16');
  assert.equal(days[6].iso, '2026-11-22');
  assert.ok(days.some(d => d.iso === '2026-11-22'));
});

test('getCalendarMonthGrid returns a complete local-date month grid', () => {
  const november = getCalendarMonthGrid('2026-11-22');
  assert.equal(november.length, 35);
  assert.equal(november[0].iso, '2026-11-01');
  assert.equal(november.find(day => day.iso === '2026-11-22')?.isCurrentMonth, true);
  assert.equal(november.find(day => day.iso === '2026-12-01')?.isCurrentMonth, false);
});
