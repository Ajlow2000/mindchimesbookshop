export type DayKey =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';

export interface DayHours {
  day: DayKey;
  label: string;
  shortLabel: string;
  /** 24-hour HH:MM in shop local time, or null when closed */
  open: string | null;
  /** 24-hour HH:MM in shop local time, or null when closed */
  close: string | null;
}

export interface SeasonalSchedule {
  id: string;
  label: string;
  /** Inclusive YYYY-MM-DD in America/Chicago */
  startDate: string;
  /** Inclusive YYYY-MM-DD in America/Chicago */
  endDate: string;
  note?: string;
  /** Overrides for any days that differ from REGULAR_HOURS */
  days: Partial<Record<DayKey, { open: string | null; close: string | null }>>;
}

export interface HolidayNotice {
  id: string;
  label: string;
  /** Inclusive YYYY-MM-DD in America/Chicago */
  startDate: string;
  /** Inclusive YYYY-MM-DD in America/Chicago */
  endDate: string;
  status: 'closed' | 'modified';
  /** 24-hour HH:MM when status === 'modified' */
  open?: string;
  /** 24-hour HH:MM when status === 'modified' */
  close?: string;
  note?: string;
}

export interface ScheduleConfig {
  timezone: string;
  timezoneLabel: string;
  regularSummary: string;
  regularHours: DayHours[];
  seasonalSchedules: SeasonalSchedule[];
  holidaySchedule: HolidayNotice[];
}

export const SCHEDULE_CONFIG: ScheduleConfig = {
  timezone: 'America/Chicago',
  timezoneLabel: 'Central Time',
  regularSummary: 'Tuesday – Saturday, 10:00 AM – 4:00 PM',
  regularHours: [
    { day: 'monday', label: 'Monday', shortLabel: 'Mon', open: null, close: null },
    { day: 'tuesday', label: 'Tuesday', shortLabel: 'Tue', open: '10:00', close: '16:00' },
    { day: 'wednesday', label: 'Wednesday', shortLabel: 'Wed', open: '10:00', close: '16:00' },
    { day: 'thursday', label: 'Thursday', shortLabel: 'Thu', open: '10:00', close: '16:00' },
    { day: 'friday', label: 'Friday', shortLabel: 'Fri', open: '10:00', close: '16:00' },
    { day: 'saturday', label: 'Saturday', shortLabel: 'Sat', open: '10:00', close: '16:00' },
    { day: 'sunday', label: 'Sunday', shortLabel: 'Sun', open: null, close: null },
  ],

  /**
   * Add seasonal hour adjustments here whenever hours shift (for example,
   * winter hours). When today falls within startDate..endDate, the site
   * automatically displays the seasonal schedule and note.
   *
   * Example:
   * {
   *   id: 'winter-2027',
   *   label: 'Winter Hours',
   *   startDate: '2027-01-05',
   *   endDate: '2027-03-31',
   *   note: 'Open Tuesday, Wednesday, and Saturday through March.',
   *   days: {
   *     thursday: { open: null, close: null },
   *     friday: { open: null, close: null },
   *   },
   * }
   */
  seasonalSchedules: [],

  /**
   * Single-day or multi-day holiday closures and modified hours.
   * Past entries are automatically hidden on the site; upcoming entries
   * within 14 days automatically surface in the top announcement banner.
   */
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
      note: 'Closed for the New Year holiday. Regular hours resume Saturday, Jan 2.',
    },
    {
      id: 'independence-day-2027',
      label: 'Independence Day',
      startDate: '2027-07-04',
      endDate: '2027-07-04',
      status: 'closed',
      note: 'Closed for the Fourth of July.',
    },
    {
      id: 'thanksgiving-break-2027',
      label: 'Thanksgiving Break',
      startDate: '2027-11-24',
      endDate: '2027-11-29',
      status: 'closed',
      note: 'Closed for Thanksgiving week. Reopening Tuesday, Nov 30 at 10:00 AM.',
    },
    {
      id: 'christmas-eve-2027',
      label: 'Christmas Eve',
      startDate: '2027-12-24',
      endDate: '2027-12-24',
      status: 'modified',
      open: '10:00',
      close: '14:00',
      note: 'Open for last-minute holiday shopping until 2:00 PM.',
    },
    {
      id: 'christmas-day-2027',
      label: 'Christmas Day',
      startDate: '2027-12-25',
      endDate: '2027-12-25',
      status: 'closed',
      note: 'Closed for Christmas Day.',
    },
  ],
};
