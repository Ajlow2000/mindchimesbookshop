import test from 'node:test';
import assert from 'node:assert/strict';
import { SCHEDULE_CONFIG, type ScheduleConfig } from '../data/hours.ts';
import {
  formatDateRange,
  formatTime12h,
  getShopStatus,
  getUpcomingHolidays,
  getWeeklyScheduleRows,
} from './schedule.ts';

test('formatTime12h formats whole hours and half hours cleanly', () => {
  assert.equal(formatTime12h('10:00'), '10 AM');
  assert.equal(formatTime12h('16:00'), '4 PM');
  assert.equal(formatTime12h('14:30'), '2:30 PM');
  assert.equal(formatTime12h('00:00'), '12 AM');
  assert.equal(formatTime12h('12:00'), '12 PM');
});

test('formatDateRange formats single days, same-month spans, and cross-month spans', () => {
  assert.equal(formatDateRange('2027-01-01', '2027-01-01'), 'Jan 1, 2027');
  assert.equal(formatDateRange('2027-11-24', '2027-11-29'), 'Nov 24–29, 2027');
  assert.equal(formatDateRange('2027-11-29', '2027-12-02'), 'Nov 29 – Dec 2, 2027');
});

test('getShopStatus reports Open Now during Tuesday-Saturday 10am-4pm Central Time', () => {
  const tuesdayMorning = new Date('2027-03-09T17:30:00Z');
  const status = getShopStatus(tuesdayMorning, SCHEDULE_CONFIG);

  assert.equal(status.state, 'open');
  assert.equal(status.badgeText, 'Open Now');
  assert.equal(status.detailText, 'Open until 4 PM');
  assert.equal(status.todayWeekday, 'tuesday');
});

test('getShopStatus reports Closed Now on Sunday and points to Tuesday opening', () => {
  const sundayAfternoon = new Date('2027-03-07T19:00:00Z');
  const status = getShopStatus(sundayAfternoon, SCHEDULE_CONFIG);

  assert.equal(status.state, 'closed');
  assert.equal(status.badgeText, 'Closed Now');
  assert.equal(status.detailText, 'Opens Tuesday at 10 AM');
});

test('getShopStatus reports Closed Now before opening on an open day', () => {
  const wednesdayEarly = new Date('2027-03-10T14:30:00Z');
  const status = getShopStatus(wednesdayEarly, SCHEDULE_CONFIG);

  assert.equal(status.state, 'closed');
  assert.equal(status.nextOpenText, 'Opens today at 10 AM');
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

test('seasonal overrides (CMS array format) modify weekly schedule rows and live status', () => {
  const winterConfig: ScheduleConfig = {
    ...SCHEDULE_CONFIG,
    seasonalSchedules: [
      {
        label: 'Winter Hours',
        startDate: '2027-01-05',
        endDate: '2027-02-28',
        note: 'Open Tue, Wed, and Sat through February.',
        overrides: [
          { day: 'thursday', closed: true, open: '', close: '' },
          { day: 'friday', closed: true, open: '', close: '' },
        ],
      },
    ],
  };

  const winterThursday = new Date('2027-01-14T17:00:00Z');
  const status = getShopStatus(winterThursday, winterConfig);
  assert.equal(status.state, 'closed');
  assert.equal(status.nextOpenText, 'Opens Saturday at 10 AM');

  const rows = getWeeklyScheduleRows(winterThursday, winterConfig);
  const thuRow = rows.find((r) => r.day === 'thursday');
  assert.equal(thuRow?.hoursLabel, 'Closed');
  assert.equal(thuRow?.isModifiedBySeason, true);
  assert.equal(thuRow?.isToday, true);
});

test('getUpcomingHolidays excludes past holidays and sorts chronologically', () => {
  const lateDec = new Date('2026-12-28T18:00:00Z');
  const upcoming = getUpcomingHolidays(lateDec, SCHEDULE_CONFIG);
  assert.equal(upcoming[0]?.id, 'new-years-eve-2026');

  const midMarch = new Date('2027-03-15T17:00:00Z');
  const afterNewYears = getUpcomingHolidays(midMarch, SCHEDULE_CONFIG);
  assert.equal(afterNewYears[0]?.id, 'independence-day-2027');
});
