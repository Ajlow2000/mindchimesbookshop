import {
  SCHEDULE_CONFIG,
  type DayHours,
  type DayKey,
  type HolidayNotice,
  type ScheduleConfig,
  type SeasonalDayOverride,
  type SeasonalSchedule,
} from '../data/hours.ts';

const WEEKDAY_MAP: Record<string, DayKey> = {
  Mon: 'monday',
  Tue: 'tuesday',
  Wed: 'wednesday',
  Thu: 'thursday',
  Fri: 'friday',
  Sat: 'saturday',
  Sun: 'sunday',
};

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export interface ShopNowParts {
  dateKey: string;
  weekday: DayKey;
  minutesFromMidnight: number;
  year: number;
  month: number;
  day: number;
}

export interface EffectiveDaySchedule {
  open: string | null;
  close: string | null;
  source: 'regular' | 'seasonal' | 'holiday';
  holiday: HolidayNotice | null;
  seasonal: SeasonalSchedule | null;
}

export type ShopState = 'open' | 'closed' | 'holiday';

export interface ShopStatus {
  state: ShopState;
  badgeText: string;
  detailText: string;
  todayDateKey: string;
  todayWeekday: DayKey;
  todaySchedule: EffectiveDaySchedule;
  activeSeasonal: SeasonalSchedule | null;
  activeHoliday: HolidayNotice | null;
  nextOpenText: string | null;
}

export interface WeeklyScheduleRow {
  day: DayKey;
  label: string;
  shortLabel: string;
  open: string | null;
  close: string | null;
  hoursLabel: string;
  isToday: boolean;
  isModifiedBySeason: boolean;
}

/** Normalize CMS time strings (treats "", null, undefined, or closed=true as null). */
export function normalizeTime(value?: string | null, closed?: boolean): string | null {
  if (closed) return null;
  if (!value) return null;
  const trimmed = value.trim();
  return /^\d{1,2}:\d{2}$/.test(trimmed) ? trimmed : null;
}

function normalizePair(
  open?: string | null,
  close?: string | null,
  closed?: boolean,
): { open: string | null; close: string | null } {
  const o = normalizeTime(open, closed);
  const c = normalizeTime(close, closed);
  return o && c ? { open: o, close: c } : { open: null, close: null };
}

export function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function formatTime12h(hhmm: string): string {
  const [rawHour, rawMinute] = hhmm.split(':').map(Number);
  const period = rawHour >= 12 ? 'PM' : 'AM';
  const hour12 = rawHour % 12 === 0 ? 12 : rawHour % 12;
  const minuteStr = rawMinute === 0 ? '' : `:${String(rawMinute).padStart(2, '0')}`;
  return `${hour12}${minuteStr} ${period}`;
}

export function formatHoursRange(
  open?: string | null,
  close?: string | null,
): string {
  const pair = normalizePair(open, close);
  if (!pair.open || !pair.close) return 'Closed';
  return `${formatTime12h(pair.open)} – ${formatTime12h(pair.close)}`;
}

export function formatDateKey(dateKey: string, includeYear = true): string {
  const [yearStr, monthStr, dayStr] = dateKey.split('-');
  const monthName = MONTH_NAMES[Number(monthStr) - 1] ?? monthStr;
  const day = Number(dayStr);
  return includeYear ? `${monthName} ${day}, ${yearStr}` : `${monthName} ${day}`;
}

export function formatDateRange(startDate: string, endDate?: string): string {
  const effectiveEnd = endDate && endDate.trim() ? endDate : startDate;
  if (startDate === effectiveEnd) {
    return formatDateKey(startDate, true);
  }
  const [startYear, startMonth] = startDate.split('-');
  const [endYear, endMonth] = effectiveEnd.split('-');
  if (startYear === endYear && startMonth === endMonth) {
    const [, , endDay] = effectiveEnd.split('-');
    return `${formatDateKey(startDate, false)}–${Number(endDay)}, ${endYear}`;
  }
  if (startYear === endYear) {
    return `${formatDateKey(startDate, false)} – ${formatDateKey(effectiveEnd, true)}`;
  }
  return `${formatDateKey(startDate, true)} – ${formatDateKey(effectiveEnd, true)}`;
}

export function addDaysToDateKey(dateKey: string, daysToAdd: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d + daysToAdd));
  const year = utc.getUTCFullYear();
  const month = String(utc.getUTCMonth() + 1).padStart(2, '0');
  const day = String(utc.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function diffDays(fromDateKey: string, toDateKey: string): number {
  const [fy, fm, fd] = fromDateKey.split('-').map(Number);
  const [ty, tm, td] = toDateKey.split('-').map(Number);
  const fromMs = Date.UTC(fy, fm - 1, fd);
  const toMs = Date.UTC(ty, tm - 1, td);
  return Math.round((toMs - fromMs) / 86_400_000);
}

export function getWeekdayForDateKey(dateKey: string): DayKey {
  const [y, m, d] = dateKey.split('-').map(Number);
  const utcDay = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const order: DayKey[] = [
    'sunday',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
  ];
  return order[utcDay];
}

export function getShopNowParts(
  now: Date = new Date(),
  timeZone: string = SCHEDULE_CONFIG.timezone,
): ShopNowParts {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });

  const parts = formatter.formatToParts(now);
  const lookup = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((p) => p.type === type)?.value ?? '';

  const year = Number(lookup('year'));
  const month = Number(lookup('month'));
  const day = Number(lookup('day'));
  const hour = Number(lookup('hour')) % 24;
  const minute = Number(lookup('minute'));
  const weekday = WEEKDAY_MAP[lookup('weekday')] ?? 'monday';

  return {
    dateKey: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    weekday,
    minutesFromMidnight: hour * 60 + minute,
    year,
    month,
    day,
  };
}

export function getActiveSeasonalSchedule(
  dateKey: string,
  config: ScheduleConfig = SCHEDULE_CONFIG,
): SeasonalSchedule | null {
  return (
    (config.seasonalSchedules ?? []).find((s) => {
      const end = s.endDate && s.endDate.trim() ? s.endDate : s.startDate;
      return dateKey >= s.startDate && dateKey <= end;
    }) ?? null
  );
}

export function getActiveHolidayNotice(
  dateKey: string,
  config: ScheduleConfig = SCHEDULE_CONFIG,
): HolidayNotice | null {
  return (
    (config.holidaySchedule ?? []).find((h) => {
      const end = h.endDate && h.endDate.trim() ? h.endDate : h.startDate;
      return dateKey >= h.startDate && dateKey <= end;
    }) ?? null
  );
}

function findSeasonalOverride(
  seasonal: SeasonalSchedule | null,
  weekday: DayKey,
): SeasonalDayOverride | undefined {
  return seasonal?.overrides?.find((o) => o.day === weekday);
}

export function getEffectiveDaySchedule(
  dateKey: string,
  config: ScheduleConfig = SCHEDULE_CONFIG,
): EffectiveDaySchedule {
  const weekday = getWeekdayForDateKey(dateKey);
  const holiday = getActiveHolidayNotice(dateKey, config);
  const seasonal = getActiveSeasonalSchedule(dateKey, config);

  if (holiday) {
    if (holiday.status === 'closed') {
      return {
        open: null,
        close: null,
        source: 'holiday',
        holiday,
        seasonal,
      };
    }
    const pair = normalizePair(holiday.open, holiday.close);
    return {
      open: pair.open,
      close: pair.close,
      source: 'holiday',
      holiday,
      seasonal,
    };
  }

  const seasonalOverride = findSeasonalOverride(seasonal, weekday);
  if (seasonalOverride) {
    const pair = normalizePair(
      seasonalOverride.open,
      seasonalOverride.close,
      seasonalOverride.closed,
    );
    return {
      open: pair.open,
      close: pair.close,
      source: 'seasonal',
      holiday: null,
      seasonal,
    };
  }

  const base = config.regularHours.find((d) => d.day === weekday);
  const pair = normalizePair(base?.open, base?.close, base?.closed);

  return {
    open: pair.open,
    close: pair.close,
    source: 'regular',
    holiday: null,
    seasonal,
  };
}

function getDayLabel(day: DayKey, config: ScheduleConfig): string {
  return config.regularHours.find((d) => d.day === day)?.label ?? day;
}

export function findNextOpenLabel(
  fromDateKey: string,
  includeToday: boolean,
  config: ScheduleConfig = SCHEDULE_CONFIG,
): string | null {
  const startOffset = includeToday ? 0 : 1;
  for (let offset = startOffset; offset <= 21; offset++) {
    const candidateKey = addDaysToDateKey(fromDateKey, offset);
    const schedule = getEffectiveDaySchedule(candidateKey, config);
    if (schedule.open && schedule.close) {
      const openFormatted = formatTime12h(schedule.open);
      if (offset === 0) {
        return `Opens today at ${openFormatted}`;
      }
      if (offset === 1) {
        return `Opens tomorrow at ${openFormatted}`;
      }
      const weekday = getWeekdayForDateKey(candidateKey);
      const dayLabel = getDayLabel(weekday, config);
      if (offset <= 6) {
        return `Opens ${dayLabel} at ${openFormatted}`;
      }
      return `Reopens ${dayLabel}, ${formatDateKey(candidateKey, false)} at ${openFormatted}`;
    }
  }
  return null;
}

export function getShopStatus(
  now: Date = new Date(),
  config: ScheduleConfig = SCHEDULE_CONFIG,
): ShopStatus {
  const parts = getShopNowParts(now, config.timezone);
  const todaySchedule = getEffectiveDaySchedule(parts.dateKey, config);
  const { open, close, holiday, seasonal } = todaySchedule;

  if (open && close) {
    const openMins = parseMinutes(open);
    const closeMins = parseMinutes(close);

    if (parts.minutesFromMidnight >= openMins && parts.minutesFromMidnight < closeMins) {
      const holidaySuffix = holiday ? ` (${holiday.label})` : '';
      return {
        state: 'open',
        badgeText: 'Open Now',
        detailText: `Open until ${formatTime12h(close)}${holidaySuffix}`,
        todayDateKey: parts.dateKey,
        todayWeekday: parts.weekday,
        todaySchedule,
        activeSeasonal: seasonal,
        activeHoliday: holiday,
        nextOpenText: null,
      };
    }

    if (parts.minutesFromMidnight < openMins) {
      const nextOpenText = `Opens today at ${formatTime12h(open)}`;
      const holidayPrefix = holiday ? `${holiday.label} · ` : '';
      return {
        state: holiday ? 'holiday' : 'closed',
        badgeText: holiday ? `${holiday.label} Hours` : 'Closed Now',
        detailText: `${holidayPrefix}${nextOpenText} (${formatHoursRange(open, close)})`,
        todayDateKey: parts.dateKey,
        todayWeekday: parts.weekday,
        todaySchedule,
        activeSeasonal: seasonal,
        activeHoliday: holiday,
        nextOpenText,
      };
    }
  }

  const nextOpenText = findNextOpenLabel(parts.dateKey, false, config);

  if (holiday && holiday.status === 'closed') {
    return {
      state: 'holiday',
      badgeText: `Closed · ${holiday.label}`,
      detailText: nextOpenText
        ? `Closed for ${holiday.label} · ${nextOpenText}`
        : `Closed for ${holiday.label}`,
      todayDateKey: parts.dateKey,
      todayWeekday: parts.weekday,
      todaySchedule,
      activeSeasonal: seasonal,
      activeHoliday: holiday,
      nextOpenText,
    };
  }

  return {
    state: 'closed',
    badgeText: 'Closed Now',
    detailText: nextOpenText ?? 'See weekly schedule below',
    todayDateKey: parts.dateKey,
    todayWeekday: parts.weekday,
    todaySchedule,
    activeSeasonal: seasonal,
    activeHoliday: holiday,
    nextOpenText,
  };
}

export function getWeeklyScheduleRows(
  now: Date = new Date(),
  config: ScheduleConfig = SCHEDULE_CONFIG,
): WeeklyScheduleRow[] {
  const parts = getShopNowParts(now, config.timezone);
  const activeSeasonal = getActiveSeasonalSchedule(parts.dateKey, config);

  return config.regularHours.map((entry: DayHours) => {
    const basePair = normalizePair(entry.open, entry.close, entry.closed);
    const seasonalOverride = findSeasonalOverride(activeSeasonal, entry.day);
    const effectivePair = seasonalOverride
      ? normalizePair(seasonalOverride.open, seasonalOverride.close, seasonalOverride.closed)
      : basePair;

    const isModifiedBySeason = Boolean(
      seasonalOverride &&
        (effectivePair.open !== basePair.open || effectivePair.close !== basePair.close),
    );

    return {
      day: entry.day,
      label: entry.label,
      shortLabel: entry.shortLabel,
      open: effectivePair.open,
      close: effectivePair.close,
      hoursLabel: formatHoursRange(effectivePair.open, effectivePair.close),
      isToday: entry.day === parts.weekday,
      isModifiedBySeason,
    };
  });
}

export interface UpcomingSeasonalItem {
  id: string;
  label: string;
  startDate: string;
  endDate: string;
  dateRangeText: string;
  summary: string;
  note: string;
  isActive: boolean;
}

export function summarizeSeasonalHours(
  seasonal: SeasonalSchedule,
  config: ScheduleConfig = SCHEDULE_CONFIG,
): string {
  if (seasonal.summary?.trim()) {
    return seasonal.summary.trim();
  }
  const openDays = config.regularHours
    .map((entry) => {
      const override = findSeasonalOverride(seasonal, entry.day);
      const pair = override
        ? normalizePair(override.open, override.close, override.closed)
        : normalizePair(entry.open, entry.close, entry.closed);
      return pair.open && pair.close
        ? { shortLabel: entry.shortLabel, range: formatHoursRange(pair.open, pair.close) }
        : null;
    })
    .filter((d): d is { shortLabel: string; range: string } => Boolean(d));

  if (openDays.length === 0) return 'Closed';
  const sameRange = openDays.every((d) => d.range === openDays[0].range);
  if (sameRange) {
    return `${openDays.map((d) => d.shortLabel).join(', ')} · ${openDays[0].range}`;
  }
  return openDays.map((d) => `${d.shortLabel} ${d.range}`).join(' · ');
}

export function getUpcomingSeasonalSchedules(
  now: Date = new Date(),
  config: ScheduleConfig = SCHEDULE_CONFIG,
): UpcomingSeasonalItem[] {
  const { dateKey } = getShopNowParts(now, config.timezone);
  return (config.seasonalSchedules ?? [])
    .filter((s) => {
      const end = s.endDate && s.endDate.trim() ? s.endDate : s.startDate;
      return Boolean(s.startDate) && end >= dateKey;
    })
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .map((s) => {
      const end = s.endDate && s.endDate.trim() ? s.endDate : s.startDate;
      return {
        id: s.id || `${s.label}-${s.startDate}`,
        label: s.label,
        startDate: s.startDate,
        endDate: end,
        dateRangeText: formatDateRange(s.startDate, end),
        summary: summarizeSeasonalHours(s, config),
        note: s.note?.trim() ?? '',
        isActive: dateKey >= s.startDate && dateKey <= end,
      };
    });
}

export function getActiveHoursSummary(
  now: Date = new Date(),
  config: ScheduleConfig = SCHEDULE_CONFIG,
): string {
  const { dateKey } = getShopNowParts(now, config.timezone);
  const activeSeasonal = getActiveSeasonalSchedule(dateKey, config);
  if (activeSeasonal) {
    return `${activeSeasonal.label}: ${summarizeSeasonalHours(activeSeasonal, config)}`;
  }
  return config.regularSummary;
}

export function getUpcomingHolidays(
  now: Date = new Date(),
  config: ScheduleConfig = SCHEDULE_CONFIG,
  limit?: number,
): HolidayNotice[] {
  const { dateKey } = getShopNowParts(now, config.timezone);
  const upcoming = (config.holidaySchedule ?? [])
    .filter((h) => {
      const end = h.endDate && h.endDate.trim() ? h.endDate : h.startDate;
      return Boolean(h.startDate) && end >= dateKey;
    })
    .sort((a, b) => a.startDate.localeCompare(b.startDate));

  return typeof limit === 'number' ? upcoming.slice(0, limit) : upcoming;
}
