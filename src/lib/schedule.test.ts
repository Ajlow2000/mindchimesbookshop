import test from 'node:test';
import assert from 'node:assert/strict';
import { SCHEDULE_CONFIG, type ScheduleConfig } from '../data/hours.ts';
import {
  formatDateRange,
  formatTime12h,
  getBannerNotice,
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
  // Tuesday, March 9, 2027 at 11:30 AM CST (UTC-6 -> 17:30Z)
  const tuesdayMorning = new Date('2027-03-09T17:30:00Z');
  const status = getShopStatus(tuesdayMorning, SCHEDULE_CONFIG);

  assert.equal(status.state, 'open');
  assert.equal(status.badgeText, 'Open Now');
  assert.equal(status.detailText, 'Open until 4 PM');
  assert.equal(status.todayWeekday, 'tuesday');
});

test('getShopStatus reports Closed Now on Sunday and points to Tuesday opening', () => {
  // Sunday, March 7, 2027 at 1:00 PM CST (UTC-6 -> 19:00Z)
  const sundayAfternoon = new Date('2027-03-07T19:00:00Z');
  const status = getShopStatus(sundayAfternoon, SCHEDULE_CONFIG);

  assert.equal(status.state, 'closed');
  assert.equal(status.badgeText, 'Closed Now');
  assert.equal(status.detailText, 'Opens Tuesday at 10 AM');
});

test('getShopStatus reports Closed Now before opening on an open day', () => {
  // Wednesday, March 10, 2027 at 8:30 AM CST (UTC-6 -> 14:30Z)
  const wednesdayEarly = new Date('2027-03-10T14:30:00Z');
  const status = getShopStatus(wednesdayEarly, SCHEDULE_CONFIG);

  assert.equal(status.state, 'closed');
  assert.equal(status.nextOpenText, 'Opens today at 10 AM');
});

test('getShopStatus respects modified holiday hours (Christmas Eve 10am-2pm)', () => {
  // Friday, Dec 24, 2027 at 1:00 PM CST (UTC-6 -> 19:00Z)
  const christmasEveOpen = new Date('2027-12-24T19:00:00Z');
  const openStatus = getShopStatus(christmasEveOpen, SCHEDULE_CONFIG);
  assert.equal(openStatus.state, 'open');
  assert.equal(openStatus.detailText, 'Open until 2 PM (Christmas Eve)');

  // Friday, Dec 24, 2027 at 3:00 PM CST (UTC-6 -> 21:00Z) — after early close,
  // and Dec 25 (Sat), Dec 26 (Sun), Dec 27 (Mon) are all closed -> Tue Dec 28!
  const christmasEveAfter = new Date('2027-12-24T21:00:00Z');
  const closedStatus = getShopStatus(christmasEveAfter, SCHEDULE_CONFIG);
  assert.equal(closedStatus.state, 'closed');
  assert.equal(closedStatus.nextOpenText, 'Opens Tuesday at 10 AM');
});

test('getShopStatus respects multi-day Thanksgiving Break closure', () => {
  // Thursday, Nov 25, 2027 at 12:00 PM CST (UTC-6 -> 18:00Z)
  const thanksgiving = new Date('2027-11-25T18:00:00Z');
  const status = getShopStatus(thanksgiving, SCHEDULE_CONFIG);

  assert.equal(status.state, 'holiday');
  assert.equal(status.badgeText, 'Closed · Thanksgiving Break');
  assert.match(status.detailText, /Opens Tuesday at 10 AM/);
});

test('seasonal overrides modify weekly schedule rows and live status', () => {
  const winterConfig: ScheduleConfig = {
    ...SCHEDULE_CONFIG,
    seasonalSchedules: [
      {
        id: 'winter-2027',
        label: 'Winter Hours',
        startDate: '2027-01-05',
        endDate: '2027-02-28',
        note: 'Open Tue, Wed, and Sat through February.',
        days: {
          thursday: { open: null, close: null },
          friday: { open: null, close: null },
        },
      },
    ],
  };

  // Thursday, Jan 14, 2027 at 11:00 AM CST (UTC-6 -> 17:00Z)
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

test('getUpcomingHolidays excludes past holidays and getBannerNotice surfaces imminent ones', () => {
  // Dec 28, 2026 at 12:00 PM CST (3 days before New Year's Eve 2026)
  const lateDec = new Date('2026-12-28T18:00:00Z');
  const upcoming = getUpcomingHolidays(lateDec, SCHEDULE_CONFIG);
  assert.equal(upcoming[0]?.id, 'new-years-eve-2026');

  const banner = getBannerNotice(lateDec, SCHEDULE_CONFIG, 14);
  if (!banner) {
    assert.fail('Expected an upcoming holiday banner');
  }
  assert.equal(banner.kind, 'holiday');
  assert.match(banner.text, /New Year's Eve/);

  // March 15, 2027 — no holiday within 14 days
  const midMarch = new Date('2027-03-15T17:00:00Z');
  assert.equal(getBannerNotice(midMarch, SCHEDULE_CONFIG, 14), null);
});
