import { WorldCalendarSystemId } from '../../types/calendar';
import { WORLD_CALENDAR_SYSTEMS, convertToWorldCalendar } from '../../data/worldCalendars';
import { getFestivalsForDate } from '../../data/festivalsAndDays';

export const WEEKDAY_FULL = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export const MONTH_FULL = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/**
 * Strictly parses a YYYY-MM-DD string into a local Date without rollover.
 * Returns null if the string is malformed or represents an impossible date (e.g. 2025-02-29).
 */
export function parseISODateStrict(value: string): Date | null {
  if (!value || typeof value !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const d = new Date(year, month - 1, day);
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) {
    return null;
  }
  return d;
}

export function formatISODate(date: Date): string {
  const y = String(date.getFullYear()).padStart(4, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatReadableDate(date: Date): string {
  return `${WEEKDAY_FULL[date.getDay()]}, ${MONTH_FULL[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

export function isGregorianLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function isJulianLeapYear(year: number): boolean {
  return year % 4 === 0;
}

export function daysInGregorianMonth(year: number, monthIndex0: number): number {
  return new Date(year, monthIndex0 + 1, 0).getDate();
}

function toUtcDays(date: Date): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

// ==================== 1. DATE CALCULATOR ====================

export interface DateDifferenceResult {
  totalDays: number;
  weeks: number;
  remainingDays: number;
  years: number;
  months: number;
  days: number;
  totalMonthsApprox: number;
  weekdays: number;
  weekends: number;
  isReversed: boolean;
  startFormatted: string;
  endFormatted: string;
}

export function calculateDateDifference(
  startStr: string,
  endStr: string,
  includeEndDate: boolean
): DateDifferenceResult | { error: string } {
  const startRaw = parseISODateStrict(startStr);
  const endRaw = parseISODateStrict(endStr);
  if (!startRaw) return { error: 'Enter a valid start date (YYYY-MM-DD).' };
  if (!endRaw) return { error: 'Enter a valid end date (YYYY-MM-DD).' };

  const isReversed = toUtcDays(endRaw) < toUtcDays(startRaw);
  const start = isReversed ? endRaw : startRaw;
  const end = isReversed ? startRaw : endRaw;

  const rawSpan = toUtcDays(end) - toUtcDays(start);
  const totalDays = includeEndDate ? rawSpan + 1 : rawSpan;

  // Calendar breakdown (years, months, days)
  const effectiveEnd = includeEndDate
    ? new Date(end.getFullYear(), end.getMonth(), end.getDate() + 1)
    : end;

  let years = effectiveEnd.getFullYear() - start.getFullYear();
  let months = effectiveEnd.getMonth() - start.getMonth();
  let days = effectiveEnd.getDate() - start.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthDays = daysInGregorianMonth(
      effectiveEnd.getFullYear(),
      effectiveEnd.getMonth() - 1
    );
    days += prevMonthDays;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  // Exact weekday / weekend count
  let weekdays = 0;
  let weekends = 0;
  const countDays = totalDays;
  if (countDays > 0) {
    const fullWeeks = Math.floor(countDays / 7);
    weekdays = fullWeeks * 5;
    weekends = fullWeeks * 2;
    const rem = countDays % 7;
    const startDow = start.getDay();
    for (let i = 0; i < rem; i++) {
      const dow = (startDow + i) % 7;
      if (dow === 0 || dow === 6) weekends++;
      else weekdays++;
    }
  }

  return {
    totalDays,
    weeks: Math.floor(totalDays / 7),
    remainingDays: totalDays % 7,
    years,
    months,
    days,
    totalMonthsApprox: years * 12 + months,
    weekdays,
    weekends,
    isReversed,
    startFormatted: formatReadableDate(startRaw),
    endFormatted: formatReadableDate(endRaw),
  };
}

export interface AddSubtractResult {
  resultDate: Date;
  isoDate: string;
  readableDate: string;
  weekday: string;
  dayDifference: number;
}

export function addSubtractDate(
  baseStr: string,
  operation: 'add' | 'subtract',
  years: number,
  months: number,
  weeks: number,
  days: number
): AddSubtractResult | { error: string } {
  const base = parseISODateStrict(baseStr);
  if (!base) return { error: 'Enter a valid starting date.' };
  if (
    !Number.isFinite(years) ||
    !Number.isFinite(months) ||
    !Number.isFinite(weeks) ||
    !Number.isFinite(days)
  ) {
    return { error: 'Offset values must be valid numbers.' };
  }
  const sign = operation === 'add' ? 1 : -1;

  // Apply years & months with month-end clamping
  const targetTotalMonths =
    base.getFullYear() * 12 + base.getMonth() + sign * (Math.trunc(years) * 12 + Math.trunc(months));
  const targetYear = Math.floor(targetTotalMonths / 12);
  const targetMonth = ((targetTotalMonths % 12) + 12) % 12;
  const maxDay = daysInGregorianMonth(targetYear, targetMonth);
  const clampedDay = Math.min(base.getDate(), maxDay);

  const afterYM = new Date(targetYear, targetMonth, clampedDay);
  const extraDays = sign * (Math.trunc(weeks) * 7 + Math.trunc(days));
  const resultDate = new Date(
    afterYM.getFullYear(),
    afterYM.getMonth(),
    afterYM.getDate() + extraDays
  );

  if (resultDate.getFullYear() < 1 || resultDate.getFullYear() > 9999) {
    return { error: 'Resulting date falls outside supported years (0001–9999).' };
  }

  return {
    resultDate,
    isoDate: formatISODate(resultDate),
    readableDate: formatReadableDate(resultDate),
    weekday: WEEKDAY_FULL[resultDate.getDay()],
    dayDifference: toUtcDays(resultDate) - toUtcDays(base),
  };
}

// ==================== 2. WORLD DATE CONVERTER (REUSES EXISTING ENGINE) ====================

export interface CalendarLimitationNote {
  isObservational: boolean;
  note: string;
}

export function getCalendarConversionNote(systemId: WorldCalendarSystemId): CalendarLimitationNote {
  const meta = WORLD_CALENDAR_SYSTEMS.find((s) => s.id === systemId);
  if (!meta) {
    return { isObservational: false, note: 'Standard calendrical conversion.' };
  }
  if (
    systemId === 'islamic-hijri' ||
    systemId === 'umm-al-qura' ||
    systemId === 'samaritan'
  ) {
    return {
      isObservational: true,
      note: 'Observational lunar calendar: local crescent moon sightings can shift dates by ±1 day relative to calculated tabular or Umm al-Qura dates.',
    };
  }
  if (meta.group === 'indian' && systemId !== 'indian-saka') {
    return {
      isObservational: true,
      note: 'Regional Indian calendrical tradition: exact month start (Purnimanta vs. Amanta) and tithi boundaries depend on local sunrise longitude.',
    };
  }
  if (meta.status === 'Reconstructed' || meta.status === 'Historical') {
    return {
      isObservational: true,
      note: `${meta.status} calendar system (${meta.region}): uses established scholarly epoch correlations for modern Gregorian dates.`,
    };
  }
  if (meta.group === 'pacific' || meta.group === 'indigenous-american') {
    return {
      isObservational: true,
      note: 'Traditional lunar/seasonal correlation: exact local observances may follow regional horizon, tide, or star-rising conventions.',
    };
  }
  return {
    isObservational: false,
    note: `Deterministic calendrical computation (${meta.region}).`,
  };
}

/**
 * Reverse lookup: given a world calendar system, a search snippet (e.g. "1 Ramadan 1447" or "15 Nisan 5786")
 * and an approximate Gregorian year, searches the shared `convertToWorldCalendar` engine directly
 * so reverse conversion is 100% consistent with forward conversion with zero duplicate math!
 */
export function reverseFindGregorianDate(
  systemId: WorldCalendarSystemId,
  searchPhrase: string,
  approxGregorianYear: number
): Array<{ gregorianDate: Date; isoDate: string; formatted: string; detail: string }> {
  const cleanTokens = searchPhrase
    .trim()
    .toLowerCase()
    .split(/[\s,/-]+/)
    .filter(Boolean);
  if (cleanTokens.length === 0) return [];

  const matches: Array<{ gregorianDate: Date; isoDate: string; formatted: string; detail: string }> = [];
  const startYear = Math.max(1900, Math.min(2100, approxGregorianYear - 1));
  const endYear = Math.max(1900, Math.min(2100, approxGregorianYear + 1));

  const cur = new Date(startYear, 0, 1);
  const end = new Date(endYear, 11, 31);
  while (cur <= end && matches.length < 8) {
    const conv = convertToWorldCalendar(cur, systemId, false);
    const haystack = `${conv.formatted} ${conv.shortLabel} ${conv.detail}`.toLowerCase();
    if (cleanTokens.every((tok) => haystack.includes(tok))) {
      const copy = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate());
      matches.push({
        gregorianDate: copy,
        isoDate: formatISODate(copy),
        formatted: conv.formatted,
        detail: conv.detail,
      });
    }
    cur.setDate(cur.getDate() + 1);
  }
  return matches;
}

// ==================== 3. WEEK NUMBER CALCULATOR ====================

export type WeekStartConvention = 'monday' | 'sunday' | 'saturday';

export interface WeekNumberResult {
  isoWeek: number;
  isoWeekYear: number;
  isoWeekday: number; // 1=Mon .. 7=Sun
  isoString: string;
  customWeekNumber: number;
  customWeekYear: number;
  weekStartDate: Date;
  weekEndDate: Date;
  totalIsoWeeksInYear: number;
  weekdayName: string;
}

export function getIsoWeeksInYear(year: number): number {
  const dec28 = new Date(Date.UTC(year, 11, 28));
  const dayNum = dec28.getUTCDay() || 7;
  dec28.setUTCDate(dec28.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(dec28.getUTCFullYear(), 0, 1));
  return Math.ceil(((dec28.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

export function calculateWeekNumber(
  dateStr: string,
  weekStartsOn: WeekStartConvention = 'monday'
): WeekNumberResult | { error: string } {
  const d = parseISODateStrict(dateStr);
  if (!d) return { error: 'Enter a valid date.' };

  // ISO 8601 week calculation
  const utc = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const isoWeekday = utc.getUTCDay() || 7; // 1=Mon..7=Sun
  utc.setUTCDate(utc.getUTCDate() + 4 - isoWeekday);
  const isoWeekYear = utc.getUTCFullYear();
  const yearStartUtc = new Date(Date.UTC(isoWeekYear, 0, 1));
  const isoWeek = Math.ceil(((utc.getTime() - yearStartUtc.getTime()) / 86400000 + 1) / 7);

  // Configurable week start convention
  const startDowIndex = weekStartsOn === 'monday' ? 1 : weekStartsOn === 'sunday' ? 0 : 6;
  const currentDow = d.getDay();
  const diffToStart = (currentDow - startDowIndex + 7) % 7;
  const weekStartDate = new Date(d.getFullYear(), d.getMonth(), d.getDate() - diffToStart);
  const weekEndDate = new Date(
    weekStartDate.getFullYear(),
    weekStartDate.getMonth(),
    weekStartDate.getDate() + 6
  );

  // Week of year under chosen convention (Week 1 contains Jan 1)
  const jan1 = new Date(d.getFullYear(), 0, 1);
  const jan1Offset = (jan1.getDay() - startDowIndex + 7) % 7;
  const dayOfYear0 = toUtcDays(d) - toUtcDays(jan1);
  const customWeekNumber = Math.floor((dayOfYear0 + jan1Offset) / 7) + 1;

  return {
    isoWeek,
    isoWeekYear,
    isoWeekday,
    isoString: `${isoWeekYear}-W${String(isoWeek).padStart(2, '0')}-${isoWeekday}`,
    customWeekNumber: weekStartsOn === 'monday' ? isoWeek : customWeekNumber,
    customWeekYear: weekStartsOn === 'monday' ? isoWeekYear : d.getFullYear(),
    weekStartDate,
    weekEndDate,
    totalIsoWeeksInYear: getIsoWeeksInYear(isoWeekYear),
    weekdayName: WEEKDAY_FULL[d.getDay()],
  };
}

// ==================== 4. DAY OF YEAR CALCULATOR ====================

export interface DayOfYearResult {
  dayOfYear: number;
  totalDaysInYear: number;
  daysRemaining: number;
  percentCompleted: number;
  quarter: 1 | 2 | 3 | 4;
  weekdayName: string;
  isLeapYear: boolean;
  isoOrdinal: string;
  readableDate: string;
}

export function calculateDayOfYear(dateStr: string): DayOfYearResult | { error: string } {
  const d = parseISODateStrict(dateStr);
  if (!d) return { error: 'Enter a valid date.' };

  const year = d.getFullYear();
  const leap = isGregorianLeapYear(year);
  const totalDaysInYear = leap ? 366 : 365;
  const jan1 = new Date(year, 0, 1);
  const dayOfYear = toUtcDays(d) - toUtcDays(jan1) + 1;
  const daysRemaining = totalDaysInYear - dayOfYear;
  const percentCompleted = Number(((dayOfYear / totalDaysInYear) * 100).toFixed(2));
  const quarter = (Math.floor(d.getMonth() / 3) + 1) as 1 | 2 | 3 | 4;

  return {
    dayOfYear,
    totalDaysInYear,
    daysRemaining,
    percentCompleted,
    quarter,
    weekdayName: WEEKDAY_FULL[d.getDay()],
    isLeapYear: leap,
    isoOrdinal: `${year}-${String(dayOfYear).padStart(3, '0')}`,
    readableDate: formatReadableDate(d),
  };
}

export function dateFromDayOfYear(year: number, dayOfYear: number): Date | { error: string } {
  if (!Number.isInteger(year) || year < 1 || year > 9999) {
    return { error: 'Year must be between 1 and 9999.' };
  }
  const maxDays = isGregorianLeapYear(year) ? 366 : 365;
  if (!Number.isInteger(dayOfYear) || dayOfYear < 1 || dayOfYear > maxDays) {
    return { error: `Day number for ${year} must be between 1 and ${maxDays}.` };
  }
  return new Date(year, 0, dayOfYear);
}

// ==================== 5. AGE CALCULATOR ====================

export interface AgeResult {
  years: number;
  months: number;
  days: number;
  totalDaysLived: number;
  totalWeeksLived: number;
  remainingWeekDays: number;
  totalMonthsLived: number;
  totalHoursApprox: number;
  birthWeekday: string;
  nextBirthdayDate: Date;
  nextBirthdayWeekday: string;
  daysUntilNextBirthday: number;
  isBirthdayToday: boolean;
  isLeapDayBirthday: boolean;
}

export function calculateAge(dobStr: string, asOfStr: string): AgeResult | { error: string } {
  const dob = parseISODateStrict(dobStr);
  const asOf = parseISODateStrict(asOfStr);
  if (!dob) return { error: 'Enter a valid date of birth.' };
  if (!asOf) return { error: 'Enter a valid target date.' };
  if (toUtcDays(asOf) < toUtcDays(dob)) {
    return { error: 'Date of birth cannot be after the target date.' };
  }

  let years = asOf.getFullYear() - dob.getFullYear();
  let months = asOf.getMonth() - dob.getMonth();
  let days = asOf.getDate() - dob.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthDays = daysInGregorianMonth(asOf.getFullYear(), asOf.getMonth() - 1);
    days += prevMonthDays;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalDaysLived = toUtcDays(asOf) - toUtcDays(dob);
  const totalWeeksLived = Math.floor(totalDaysLived / 7);
  const remainingWeekDays = totalDaysLived % 7;
  const totalMonthsLived = years * 12 + months;
  const isLeapDayBirthday = dob.getMonth() === 1 && dob.getDate() === 29;

  // Next birthday calculation (for Feb 29, observes Mar 1 in non-leap years)
  const buildBirthdayForYear = (yr: number): Date => {
    if (isLeapDayBirthday && !isGregorianLeapYear(yr)) {
      return new Date(yr, 2, 1);
    }
    return new Date(yr, dob.getMonth(), dob.getDate());
  };

  let nextBirthdayDate = buildBirthdayForYear(asOf.getFullYear());
  const isBirthdayToday = toUtcDays(nextBirthdayDate) === toUtcDays(asOf);
  if (toUtcDays(nextBirthdayDate) <= toUtcDays(asOf)) {
    nextBirthdayDate = buildBirthdayForYear(asOf.getFullYear() + 1);
  }
  const daysUntilNextBirthday = isBirthdayToday
    ? 0
    : toUtcDays(nextBirthdayDate) - toUtcDays(asOf);

  return {
    years,
    months,
    days,
    totalDaysLived,
    totalWeeksLived,
    remainingWeekDays,
    totalMonthsLived,
    totalHoursApprox: totalDaysLived * 24,
    birthWeekday: WEEKDAY_FULL[dob.getDay()],
    nextBirthdayDate,
    nextBirthdayWeekday: WEEKDAY_FULL[nextBirthdayDate.getDay()],
    daysUntilNextBirthday,
    isBirthdayToday,
    isLeapDayBirthday,
  };
}

// ==================== 6. LEAP YEAR CHECKER ====================

export interface LeapYearCheckResult {
  year: number;
  isGregorianLeap: boolean;
  isJulianLeap: boolean;
  gregorianReason: string;
  julianReason: string;
  nextGregorianLeap: number;
  previousGregorianLeaps: number[];
  nextJulianLeap: number;
}

export function checkLeapYear(year: number): LeapYearCheckResult | { error: string } {
  if (!Number.isInteger(year) || year < 1 || year > 9999) {
    return { error: 'Enter a whole year between 1 and 9999.' };
  }

  const isGreg = isGregorianLeapYear(year);
  const isJul = isJulianLeapYear(year);

  let gregorianReason: string;
  if (year % 400 === 0) {
    gregorianReason = `${year} is divisible by 400, so it qualifies as a Gregorian leap year (366 days).`;
  } else if (year % 100 === 0) {
    gregorianReason = `${year} is a century year divisible by 100 but not by 400, so it is a common year (365 days) in the Gregorian calendar.`;
  } else if (year % 4 === 0) {
    gregorianReason = `${year} is divisible by 4 and is not a century year, making it a Gregorian leap year (366 days).`;
  } else {
    gregorianReason = `${year} is not divisible by 4, so it is a common year (365 days).`;
  }

  const julianReason = isJul
    ? `${year} is divisible by 4, so it is a leap year (366 days) under Julian calendar rules.`
    : `${year} is not divisible by 4, so it is a common year (365 days) under Julian rules.`;

  let nextGreg = year + 1;
  while (!isGregorianLeapYear(nextGreg)) nextGreg++;

  const prevGregs: number[] = [];
  let p = year - 1;
  while (prevGregs.length < 3 && p >= 1) {
    if (isGregorianLeapYear(p)) prevGregs.push(p);
    p--;
  }

  let nextJul = year + 1;
  while (!isJulianLeapYear(nextJul)) nextJul++;

  return {
    year,
    isGregorianLeap: isGreg,
    isJulianLeap: isJul,
    gregorianReason,
    julianReason,
    nextGregorianLeap: nextGreg,
    previousGregorianLeaps: prevGregs,
    nextJulianLeap: nextJul,
  };
}

export function getLeapYearsInRange(
  startYear: number,
  endYear: number,
  calendar: 'gregorian' | 'julian'
): number[] | { error: string } {
  if (!Number.isInteger(startYear) || !Number.isInteger(endYear)) {
    return { error: 'Enter valid whole years for the range.' };
  }
  const low = Math.min(startYear, endYear);
  const high = Math.max(startYear, endYear);
  if (low < 1 || high > 9999) return { error: 'Years must be between 1 and 9999.' };
  if (high - low > 1000) return { error: 'Please choose a range of 1,000 years or fewer.' };

  const list: number[] = [];
  for (let y = low; y <= high; y++) {
    if (calendar === 'gregorian' ? isGregorianLeapYear(y) : isJulianLeapYear(y)) {
      list.push(y);
    }
  }
  return list;
}

// ==================== 7. WORKING DAYS CALCULATOR ====================

export interface ExcludedHolidayDetail {
  date: string;
  weekday: string;
  name: string;
  source: 'public' | 'custom';
}

export interface WorkingDaysResult {
  totalCalendarDays: number;
  workingDays: number;
  weekendDays: number;
  excludedHolidayCount: number;
  excludedHolidays: ExcludedHolidayDetail[];
  holidaysOnWeekendsCount: number;
}

export function calculateWorkingDays(
  startStr: string,
  endStr: string,
  workingWeekdays: number[], // 0=Sun..6=Sat
  regionCode: string | 'NONE',
  customHolidayDates: string[]
): WorkingDaysResult | { error: string } {
  const startRaw = parseISODateStrict(startStr);
  const endRaw = parseISODateStrict(endStr);
  if (!startRaw) return { error: 'Enter a valid start date.' };
  if (!endRaw) return { error: 'Enter a valid end date.' };

  const start = toUtcDays(startRaw) <= toUtcDays(endRaw) ? startRaw : endRaw;
  const end = toUtcDays(startRaw) <= toUtcDays(endRaw) ? endRaw : startRaw;
  const totalCalendarDays = toUtcDays(end) - toUtcDays(start) + 1;
  if (totalCalendarDays > 3660) {
    return { error: 'Please select a range of 10 years or fewer for detailed holiday breakdowns.' };
  }

  const workSet = new Set(workingWeekdays);
  const customSet = new Set(customHolidayDates.map((s) => s.trim()).filter(Boolean));
  const holidayLayerOnly = new Set<string>(['national-holidays']);

  let workingDays = 0;
  let weekendDays = 0;
  let holidaysOnWeekendsCount = 0;
  const excludedHolidays: ExcludedHolidayDetail[] = [];

  const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  while (cur <= end) {
    const key = formatISODate(cur);
    const dow = cur.getDay();
    const isWorkWeekday = workSet.has(dow);

    let holidayName: string | null = null;
    let holidaySource: 'public' | 'custom' = 'public';

    if (customSet.has(key)) {
      holidayName = 'Custom Holiday';
      holidaySource = 'custom';
    } else if (regionCode !== 'NONE') {
      const pub = getFestivalsForDate(cur, holidayLayerOnly, regionCode);
      if (pub.length > 0) {
        holidayName = pub[0].title;
        holidaySource = 'public';
      }
    }

    if (!isWorkWeekday) {
      weekendDays++;
      if (holidayName) holidaysOnWeekendsCount++;
    } else if (holidayName) {
      excludedHolidays.push({
        date: key,
        weekday: WEEKDAY_FULL[dow],
        name: holidayName,
        source: holidaySource,
      });
    } else {
      workingDays++;
    }

    cur.setDate(cur.getDate() + 1);
  }

  return {
    totalCalendarDays,
    workingDays,
    weekendDays,
    excludedHolidayCount: excludedHolidays.length,
    excludedHolidays,
    holidaysOnWeekendsCount,
  };
}

// ==================== 8. FISCAL YEAR CALCULATOR ====================

export interface FiscalCountryPreset {
  id: string;
  label: string;
  startMonth: number; // 1..12
  startDay: number; // 1..31
  note: string;
}

export const FISCAL_COUNTRY_PRESETS: FiscalCountryPreset[] = [
  { id: 'IN', label: 'India (April 1 – March 31)', startMonth: 4, startDay: 1, note: 'Standard Indian financial year (FY) for government and companies.' },
  { id: 'US_FED', label: 'United States Federal (October 1 – September 30)', startMonth: 10, startDay: 1, note: 'US federal government fiscal year.' },
  { id: 'UK_TAX', label: 'United Kingdom Personal Tax (April 6 – April 5)', startMonth: 4, startDay: 6, note: 'UK HM Revenue & Customs personal tax year.' },
  { id: 'UK_CORP', label: 'United Kingdom Corporate / Gov (April 1 – March 31)', startMonth: 4, startDay: 1, note: 'UK government & corporation financial year.' },
  { id: 'AU', label: 'Australia & New Zealand (July 1 – June 30)', startMonth: 7, startDay: 1, note: 'Standard Australian financial year.' },
  { id: 'JP', label: 'Japan (April 1 – March 31)', startMonth: 4, startDay: 1, note: 'Japanese government and corporate fiscal year.' },
  { id: 'CA', label: 'Canada Federal (April 1 – March 31)', startMonth: 4, startDay: 1, note: 'Government of Canada fiscal year.' },
  { id: 'CAL', label: 'Calendar Year / EU / China (January 1 – December 31)', startMonth: 1, startDay: 1, note: 'Aligned with the Gregorian calendar year.' },
];

export interface FiscalQuarterInfo {
  quarter: 1 | 2 | 3 | 4;
  label: string;
  start: Date;
  end: Date;
  isCurrent: boolean;
}

export interface FiscalYearResult {
  fiscalYearLabel: string;
  fiscalStartYear: number;
  fiscalEndYear: number;
  startDate: Date;
  endDate: Date;
  currentQuarter: 1 | 2 | 3 | 4;
  quarters: FiscalQuarterInfo[];
  dayInFiscalYear: number;
  totalDaysInFiscalYear: number;
  remainingDays: number;
  percentCompleted: number;
}

export function calculateFiscalYear(
  dateStr: string,
  startMonth: number,
  startDay: number
): FiscalYearResult | { error: string } {
  const ref = parseISODateStrict(dateStr);
  if (!ref) return { error: 'Enter a valid reference date.' };
  if (startMonth < 1 || startMonth > 12) return { error: 'Fiscal start month must be 1–12.' };
  const maxDayForStart = daysInGregorianMonth(ref.getFullYear(), startMonth - 1);
  if (startDay < 1 || startDay > maxDayForStart) {
    return { error: `Fiscal start day must be between 1 and ${maxDayForStart}.` };
  }

  const candidateStart = new Date(ref.getFullYear(), startMonth - 1, startDay);
  const fyStart =
    toUtcDays(ref) >= toUtcDays(candidateStart)
      ? candidateStart
      : new Date(ref.getFullYear() - 1, startMonth - 1, startDay);

  const nextFyStart = new Date(fyStart.getFullYear() + 1, startMonth - 1, startDay);
  const fyEnd = new Date(
    nextFyStart.getFullYear(),
    nextFyStart.getMonth(),
    nextFyStart.getDate() - 1
  );

  const fiscalStartYear = fyStart.getFullYear();
  const fiscalEndYear = fyEnd.getFullYear();
  const fiscalYearLabel =
    fiscalStartYear === fiscalEndYear
      ? `FY ${fiscalStartYear}`
      : `FY ${fiscalStartYear}–${String(fiscalEndYear).slice(-2)}`;

  const quarters: FiscalQuarterInfo[] = [];
  let currentQuarter: 1 | 2 | 3 | 4 = 1;

  for (let q = 0; q < 4; q++) {
    const qStart = new Date(fyStart.getFullYear(), fyStart.getMonth() + q * 3, fyStart.getDate());
    const nextQStart =
      q === 3
        ? nextFyStart
        : new Date(fyStart.getFullYear(), fyStart.getMonth() + (q + 1) * 3, fyStart.getDate());
    const qEnd = new Date(nextQStart.getFullYear(), nextQStart.getMonth(), nextQStart.getDate() - 1);
    const isCurrent = toUtcDays(ref) >= toUtcDays(qStart) && toUtcDays(ref) <= toUtcDays(qEnd);
    if (isCurrent) currentQuarter = (q + 1) as 1 | 2 | 3 | 4;
    quarters.push({
      quarter: (q + 1) as 1 | 2 | 3 | 4,
      label: `Q${q + 1}`,
      start: qStart,
      end: qEnd,
      isCurrent,
    });
  }

  const totalDaysInFiscalYear = toUtcDays(fyEnd) - toUtcDays(fyStart) + 1;
  const dayInFiscalYear = toUtcDays(ref) - toUtcDays(fyStart) + 1;
  const remainingDays = totalDaysInFiscalYear - dayInFiscalYear;
  const percentCompleted = Number(((dayInFiscalYear / totalDaysInFiscalYear) * 100).toFixed(1));

  return {
    fiscalYearLabel,
    fiscalStartYear,
    fiscalEndYear,
    startDate: fyStart,
    endDate: fyEnd,
    currentQuarter,
    quarters,
    dayInFiscalYear,
    totalDaysInFiscalYear,
    remainingDays,
    percentCompleted,
  };
}
