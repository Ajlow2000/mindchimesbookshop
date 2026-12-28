import hoursJson from './hours.json' with { type: 'json' };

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
  closed?: boolean;
  /** 24-hour HH:MM in shop local time, or empty/null when closed */
  open?: string | null;
  /** 24-hour HH:MM in shop local time, or empty/null when closed */
  close?: string | null;
}

export interface SeasonalDayOverride {
  day: DayKey;
  closed?: boolean;
  open?: string | null;
  close?: string | null;
}

export interface SeasonalSchedule {
  id?: string;
  label: string;
  /** Inclusive YYYY-MM-DD in America/Chicago */
  startDate: string;
  /** Inclusive YYYY-MM-DD in America/Chicago */
  endDate: string;
  /** Optional short summary (e.g., "Thursday – Saturday, 10:00 AM – 4:00 PM") */
  summary?: string;
  note?: string;
  /** Day-level overrides for this seasonal period (CMS-friendly list) */
  overrides?: SeasonalDayOverride[];
}

export interface HolidayNotice {
  id?: string;
  label: string;
  /** Inclusive YYYY-MM-DD in America/Chicago */
  startDate: string;
  /** Inclusive YYYY-MM-DD in America/Chicago */
  endDate: string;
  status: 'closed' | 'modified';
  /** 24-hour HH:MM when status === 'modified' */
  open?: string | null;
  /** 24-hour HH:MM when status === 'modified' */
  close?: string | null;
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

export const SCHEDULE_CONFIG: ScheduleConfig = hoursJson as ScheduleConfig;
