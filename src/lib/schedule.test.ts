import test from 'node:test';
import assert from 'node:assert/strict';
import { SCHEDULE_CONFIG } from '../data/hours.ts';
import {
  formatDateRange,
  formatTime12h,
  getActiveHoursSummary,
  getShopStatus,
  getUpcomingHolidays,
  getUpcomingSeasonalSchedules,
  getWeeklyScheduleRows,
} from './schedule.ts';

test('formatTime12h formats whole hours and half hours cleanly', () => {
  assert.equal(formatTime12h('10:00'), '10 AM');
  assert.equal(formatTime12h('16:00'), '4 PM');
  assert.equal(formatTime12h('14:30'), '2:30 PM');
  assert.equal(formatTime12h('00:00'), '12 AM');
  assert.equal(formatTime12h('12:00'), '12 PM');
});

test('formatDateRange formats single days, same-month spans, and cross-year spans', () => {
  assert.equal(formatDateRange('2027-01-01', '2027-01-01'), 'Jan 1, 2027');
  assert.equal(formatDateRange('2027-11-24', '2027-11-29'), 'Nov 24–29, 2027');
  assert.equal(formatDateRange('2027-11-29', '2027-12-02'), 'Nov 29 – Dec 2, 2027');
  assert.equal(formatDateRange('2026-12-01', '2027-03-16'), 'Dec 1, 2026 – Mar 16, 2027');
});

test('regular operating hours apply outside Winter Schedule (April Tuesday 11:30 AM CDT)', () => {
  // Tuesday, April 6, 2027 at 11:30 AM CDT (UTC-5 -> 16:30Z)
  const aprilTuesday = new Date('2027-04-06T16:30:00Z');
  const status = getShopStatus(aprilTuesday, SCHEDULE_CONFIG);

  assert.equal(status.state, 'open');
  assert.equal(status.badgeText, 'Open Now');
  assert.equal(status.detailText, 'Open until 4 PM');
  assert.equal(status.activeSeasonal, null);
  assert.equal(getActiveHoursSummary(aprilTuesday, SCHEDULE_CONFIG), SCHEDULE_CONFIG.regularSummary);
});

test('regular operating hours resume immediately after Winter Schedule ends (Mar 17, 2027)', () => {
  // Wednesday, March 17, 2027 at 11:00 AM CDT (UTC-5 -> 16:00Z)
  const dayAfterWinter = new Date('2027-03-17T16:00:00Z');
  const status = getShopStatus(dayAfterWinter, SCHEDULE_CONFIG);

  assert.equal(status.state, 'open');
  assert.equal(status.activeSeasonal, null);
  assert.equal(getUpcomingSeasonalSchedules(dayAfterWinter, SCHEDULE_CONFIG).length, 0);
});

test('Winter Schedule (Dec 1 – Mar 16) closes Tuesday & Wednesday and keeps Thu–Sat open', () => {
  // Tuesday, Jan 12, 2027 at 11:30 AM CST (UTC-6 -> 17:30Z)
  const winterTuesday = new Date('2027-01-12T17:30:00Z');
  const status = getShopStatus(winterTuesday, SCHEDULE_CONFIG);

  assert.equal(status.state, 'closed');
  assert.equal(status.activeSeasonal?.label, 'Winter Schedule');
  assert.equal(status.nextOpenText, 'Opens Thursday at 10 AM');

  const rows = getWeeklyScheduleRows(winterTuesday, SCHEDULE_CONFIG);
  assert.equal(rows.find((r) => r.day === 'tuesday')?.hoursLabel, 'Closed');
  assert.equal(rows.find((r) => r.day === 'tuesday')?.isModifiedBySeason, true);
  assert.equal(rows.find((r) => r.day === 'wednesday')?.hoursLabel, 'Closed');
  assert.equal(rows.find((r) => r.day === 'thursday')?.hoursLabel, '10 AM – 4 PM');

  assert.match(
    getActiveHoursSummary(winterTuesday, SCHEDULE_CONFIG),
    /Winter Schedule: Thursday – Saturday/,
  );

  // Thursday, Jan 14, 2027 at 11:30 AM CST (UTC-6 -> 17:30Z) -> Open!
  const winterThursday = new Date('2027-01-14T17:30:00Z');
  assert.equal(getShopStatus(winterThursday, SCHEDULE_CONFIG).state, 'open');
});

test('observed holiday overrides active Winter Schedule (New Year Day Friday Jan 1, 2027)', () => {
  // Friday, Jan 1, 2027 at 11:00 AM CST (UTC-6 -> 17:00Z) — normally open in Winter Schedule
  const newYearsDay = new Date('2027-01-01T17:00:00Z');
  const status = getShopStatus(newYearsDay, SCHEDULE_CONFIG);

  assert.equal(status.state, 'holiday');
  assert.equal(status.badgeText, "Closed · New Year's Day");
  assert.equal(status.nextOpenText, 'Opens tomorrow at 10 AM');
});

test('getShopStatus reports Closed Now on Sunday and points to next open day', () => {
  // Sunday, April 11, 2027 at 1:00 PM CDT (UTC-5 -> 18:00Z)
  const aprilSunday = new Date('2027-04-11T18:00:00Z');
  const status = getShopStatus(aprilSunday, SCHEDULE_CONFIG);

  assert.equal(status.state, 'closed');
  assert.equal(status.badgeText, 'Closed Now');
  assert.equal(status.detailText, 'Opens Tuesday at 10 AM');
});

test('getShopStatus respects modified holiday hours (Christmas Eve 10am-2pm)', () => {
  const christmasEveOpen = new Date('2027-12-24T19:00:00Z');
  const openStatus = getShopStatus(christmasEveOpen, SCHEDULE_CONFIG);
  assert.equal(openStatus.state, 'open');
  assert.equal(openStatus.detailText, 'Open until 2 PM (Christmas Eve)');

  const christmasEveAfter = new Date('2027-12-24T21:00:00Z');
  const closedStatus = getShopStatus(christmasEveAfter, SCHEDULE_CONFIG);
  assert.equal(closedStatus.state, 'closed');
  assert.equal(closedStatus.nextOpenText, 'Opens Tuesday at 10 AM');
});

test('getShopStatus respects multi-day Thanksgiving Break closure', () => {
  const thanksgiving = new Date('2027-11-25T18:00:00Z');
  const status = getShopStatus(thanksgiving, SCHEDULE_CONFIG);

  assert.equal(status.state, 'holiday');
  assert.equal(status.badgeText, 'Closed · Thanksgiving Break');
  assert.match(status.detailText, /Opens Tuesday at 10 AM/);
});

test('getUpcomingSeasonalSchedules surfaces upcoming schedules before they begin', () => {
  const november = new Date('2026-11-15T18:00:00Z');
  const upcoming = getUpcomingSeasonalSchedules(november, SCHEDULE_CONFIG);
  assert.equal(upcoming.length, 1);
  assert.equal(upcoming[0].label, 'Winter Schedule');
  assert.equal(upcoming[0].isActive, false);
  assert.equal(upcoming[0].dateRangeText, 'Dec 1, 2026 – Mar 16, 2027');

  const december = new Date('2026-12-28T18:00:00Z');
  const active = getUpcomingSeasonalSchedules(december, SCHEDULE_CONFIG);
  assert.equal(active[0].isActive, true);
});

test('getUpcomingHolidays excludes past holidays and sorts chronologically', () => {
  const lateDec = new Date('2026-12-28T18:00:00Z');
  const upcoming = getUpcomingHolidays(lateDec, SCHEDULE_CONFIG);
  assert.equal(upcoming[0]?.id, 'new-years-eve-2026');

  const midMarch = new Date('2027-03-15T17:00:00Z');
  const afterNewYears = getUpcomingHolidays(midMarch, SCHEDULE_CONFIG);
  assert.equal(afterNewYears[0]?.id, 'independence-day-2027');
});
