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

/**
 * Self-contained fixture so editing real store hours/holidays in Sveltia CMS
 * (src/data/hours.json) never breaks unit tests or CI deployments.
 */
const FIXTURE_CONFIG: ScheduleConfig = {
  timezone: 'America/Chicago',
  timezoneLabel: 'Central Time',
  regularSummary: 'Tuesday – Saturday, 10:00 AM – 4:00 PM',
  regularHours: [
    { day: 'monday', label: 'Monday', shortLabel: 'Mon', closed: true, open: '', close: '' },
    { day: 'tuesday', label: 'Tuesday', shortLabel: 'Tue', closed: false, open: '10:00', close: '16:00' },
    { day: 'wednesday', label: 'Wednesday', shortLabel: 'Wed', closed: false, open: '10:00', close: '16:00' },
    { day: 'thursday', label: 'Thursday', shortLabel: 'Thu', closed: false, open: '10:00', close: '16:00' },
    { day: 'friday', label: 'Friday', shortLabel: 'Fri', closed: false, open: '10:00', close: '16:00' },
    { day: 'saturday', label: 'Saturday', shortLabel: 'Sat', closed: false, open: '10:00', close: '16:00' },
    { day: 'sunday', label: 'Sunday', shortLabel: 'Sun', closed: true, open: '', close: '' },
  ],
  holidaySchedule: [
    {
      id: 'new-years-eve-2026',
      label: "New Year's Eve",
      startDate: '2026-12-31',
      endDate: '2026-12-31',
      status: 'modified',
      open: '10:00',
      close: '14:00',
      note: 'Early holiday closing at 2:00 PM.',
    },
    {
      id: 'new-years-day-2027',
      label: "New Year's Day",
      startDate: '2027-01-01',
      endDate: '2027-01-01',
      status: 'closed',
    },
    {
      id: 'independence-day-2027',
      label: 'Independence Day',
      startDate: '2027-07-04',
      endDate: '2027-07-04',
      status: 'closed',
    },
    {
      id: 'thanksgiving-break-2027',
      label: 'Thanksgiving Break',
      startDate: '2027-11-24',
      endDate: '2027-11-29',
      status: 'closed',
    },
    {
      id: 'christmas-eve-2027',
      label: 'Christmas Eve',
      startDate: '2027-12-24',
      endDate: '2027-12-24',
      status: 'modified',
      open: '10:00',
      close: '14:00',
    },
    {
      id: 'christmas-day-2027',
      label: 'Christmas Day',
      startDate: '2027-12-25',
      endDate: '2027-12-25',
      status: 'closed',
    },
  ],
};

test('live src/data/hours.json config is structurally valid and evaluates cleanly', () => {
  assert.equal(SCHEDULE_CONFIG.regularHours.length, 7);
  assert.ok(SCHEDULE_CONFIG.timezone);
  const status = getShopStatus(new Date(), SCHEDULE_CONFIG);
  assert.ok(['open', 'closed', 'holiday'].includes(status.state));
  assert.equal(getWeeklyScheduleRows(new Date(), SCHEDULE_CONFIG).length, 7);
});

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

test('getShopStatus reports Open Now during Tuesday-Saturday 10am-4pm Central Time', () => {
  const aprilTuesday = new Date('2027-04-06T16:30:00Z');
  const status = getShopStatus(aprilTuesday, FIXTURE_CONFIG);

  assert.equal(status.state, 'open');
  assert.equal(status.badgeText, 'Open Now');
  assert.equal(status.detailText, 'Open until 4 PM');
  assert.equal(status.todayWeekday, 'tuesday');
});

test('getShopStatus reports Closed Now on Sunday and points to Tuesday opening', () => {
  const aprilSunday = new Date('2027-04-11T18:00:00Z');
  const status = getShopStatus(aprilSunday, FIXTURE_CONFIG);

  assert.equal(status.state, 'closed');
  assert.equal(status.badgeText, 'Closed Now');
  assert.equal(status.detailText, 'Opens Tuesday at 10 AM');
});

test('observed holiday overrides regular hours (New Year Day Friday Jan 1, 2027)', () => {
  const newYearsDay = new Date('2027-01-01T17:00:00Z');
  const status = getShopStatus(newYearsDay, FIXTURE_CONFIG);

  assert.equal(status.state, 'holiday');
  assert.equal(status.badgeText, "Closed · New Year's Day");
  assert.equal(status.nextOpenText, 'Opens tomorrow at 10 AM');
});

test('getShopStatus respects modified holiday hours (Christmas Eve 10am-2pm)', () => {
  const christmasEveOpen = new Date('2027-12-24T19:00:00Z');
  const openStatus = getShopStatus(christmasEveOpen, FIXTURE_CONFIG);
  assert.equal(openStatus.state, 'open');
  assert.equal(openStatus.detailText, 'Open until 2 PM (Christmas Eve)');

  const christmasEveAfter = new Date('2027-12-24T21:00:00Z');
  const closedStatus = getShopStatus(christmasEveAfter, FIXTURE_CONFIG);
  assert.equal(closedStatus.state, 'closed');
  assert.equal(closedStatus.nextOpenText, 'Opens Tuesday at 10 AM');
});

test('getShopStatus respects multi-day Thanksgiving Break closure', () => {
  const thanksgiving = new Date('2027-11-25T18:00:00Z');
  const status = getShopStatus(thanksgiving, FIXTURE_CONFIG);

  assert.equal(status.state, 'holiday');
  assert.equal(status.badgeText, 'Closed · Thanksgiving Break');
  assert.match(status.detailText, /Opens Tuesday at 10 AM/);
});

test('getUpcomingHolidays excludes past holidays and sorts chronologically', () => {
  const lateDec = new Date('2026-12-28T18:00:00Z');
  const upcoming = getUpcomingHolidays(lateDec, FIXTURE_CONFIG);
  assert.equal(upcoming[0]?.id, 'new-years-eve-2026');

  const midMarch = new Date('2027-03-15T17:00:00Z');
  const afterNewYears = getUpcomingHolidays(midMarch, FIXTURE_CONFIG);
  assert.equal(afterNewYears[0]?.id, 'independence-day-2027');
});
