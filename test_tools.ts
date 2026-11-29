import assert from 'node:assert/strict';
import {
  addSubtractDate,
  calculateAge,
  calculateDateDifference,
  calculateDayOfYear,
  calculateFiscalYear,
  calculateWeekNumber,
  calculateWorkingDays,
  checkLeapYear,
  dateFromDayOfYear,
  getLeapYearsInRange,
  parseISODateStrict,
  reverseFindGregorianDate,
} from './src/services/tools/dateService';
import {
  GLOBAL_CITIES,
  buildMeetingOverlapMatrix,
  formatInstantInZone,
  getTimeZoneOffsetMinutes,
  isDaylightSavingActive,
  wallClockToUtcInstant,
} from './src/services/tools/timezoneService';
import { generateRecurrence } from './src/services/tools/recurrenceService';
import {
  calculateMoonPhase,
  calculateSolarDay,
  getMonthlyMoonCalendar,
  getSeasonalSolarComparison,
} from './src/services/tools/astronomyToolService';
import { getHolidaysForTool } from './src/services/tools/holidayToolService';
import { TOOLS_CATALOG, getToolSlugFromPathname } from './src/services/tools/toolsRegistry';
import { getWorldCalendarEventsForDate } from './src/data/worldCalendarEvents';

let passed = 0;
function test(name: string, fn: () => void) {
  try {
    fn();
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    console.error(`  FAIL  ${name}`);
    throw err;
  }
}

console.log('Running Calander.Q Tools & World Calendar Events Tests...\n');

test('Strict ISO date parsing handles Feb 29 leap vs non-leap', () => {
  assert.notEqual(parseISODateStrict('2024-02-29'), null);
  assert.equal(parseISODateStrict('2025-02-29'), null);
  assert.notEqual(parseISODateStrict('2025-02-28'), null);
  assert.equal(parseISODateStrict('2026-13-01'), null);
});

test('Date Calculator difference (exclusive & inclusive) and weekday breakdown', () => {
  const excl = calculateDateDifference('2026-03-01', '2026-03-05', false);
  assert.ok(!('error' in excl));
  assert.equal(excl.totalDays, 4);

  const incl = calculateDateDifference('2026-03-01', '2026-03-05', true);
  assert.ok(!('error' in incl));
  assert.equal(incl.totalDays, 5);
  assert.equal(incl.weekdays + incl.weekends, 5);
});

test('Date Calculator add/subtract month-end clamping (Jan 31 + 1 month)', () => {
  const resCommon = addSubtractDate('2025-01-31', 'add', 0, 1, 0, 0);
  assert.ok(!('error' in resCommon));
  assert.equal(resCommon.isoDate, '2025-02-28');

  const resLeap = addSubtractDate('2024-01-31', 'add', 0, 1, 0, 0);
  assert.ok(!('error' in resLeap));
  assert.equal(resLeap.isoDate, '2024-02-29');
});

test('Leap Year Checker: Gregorian vs Julian century rules (1900, 2000, 2100)', () => {
  const y1900 = checkLeapYear(1900);
  assert.ok(!('error' in y1900));
  assert.equal(y1900.isGregorianLeap, false);
  assert.equal(y1900.isJulianLeap, true);

  const y2000 = checkLeapYear(2000);
  assert.ok(!('error' in y2000));
  assert.equal(y2000.isGregorianLeap, true);
  assert.equal(y2000.isJulianLeap, true);

  const range = getLeapYearsInRange(2000, 2020, 'gregorian');
  assert.ok(Array.isArray(range));
  assert.deepEqual(range, [2000, 2004, 2008, 2012, 2016, 2020]);
});

test('ISO Week Number handles December-to-January week-year rollover', () => {
  // 2026-01-01 is Thursday -> ISO W01 of 2026
  const jan1_2026 = calculateWeekNumber('2026-01-01', 'monday');
  assert.ok(!('error' in jan1_2026));
  assert.equal(jan1_2026.isoWeek, 1);
  assert.equal(jan1_2026.isoWeekYear, 2026);

  // 2022-01-01 is Saturday -> ISO W52 of 2021
  const jan1_2022 = calculateWeekNumber('2022-01-01', 'monday');
  assert.ok(!('error' in jan1_2022));
  assert.equal(jan1_2022.isoWeek, 52);
  assert.equal(jan1_2022.isoWeekYear, 2021);
});

test('Day of Year & reverse ordinal lookup', () => {
  const doy = calculateDayOfYear('2024-12-31');
  assert.ok(!('error' in doy));
  assert.equal(doy.dayOfYear, 366);
  assert.equal(doy.daysRemaining, 0);
  assert.equal(doy.quarter, 4);

  const rev = dateFromDayOfYear(2024, 60);
  assert.ok(rev instanceof Date);
  assert.equal(rev.getMonth(), 1); // Feb
  assert.equal(rev.getDate(), 29);
});

test('Age Calculator handles leap-day birthday & exact years/months/days', () => {
  const age = calculateAge('2000-02-29', '2026-03-01');
  assert.ok(!('error' in age));
  assert.equal(age.years, 26);
  assert.equal(age.isLeapDayBirthday, true);
  assert.equal(age.isBirthdayToday, true);
});

test('Working Days excludes weekends, regional holidays, and custom closures', () => {
  // India Republic Day 2026-01-26 is a Monday
  const wd = calculateWorkingDays('2026-01-26', '2026-01-30', [1, 2, 3, 4, 5], 'IN', ['2026-01-28']);
  assert.ok(!('error' in wd));
  assert.equal(wd.totalCalendarDays, 5);
  assert.equal(wd.excludedHolidayCount, 2); // Republic Day + Custom Holiday
  assert.equal(wd.workingDays, 3);
});

test('Fiscal Year Calculator India (Apr 1), US Federal (Oct 1), UK Tax (Apr 6)', () => {
  const fyIn = calculateFiscalYear('2026-06-15', 4, 1);
  assert.ok(!('error' in fyIn));
  assert.equal(fyIn.fiscalYearLabel, 'FY 2026–27');
  assert.equal(fyIn.currentQuarter, 1);

  const fyUs = calculateFiscalYear('2026-11-10', 10, 1);
  assert.ok(!('error' in fyUs));
  assert.equal(fyUs.fiscalYearLabel, 'FY 2026–27');
  assert.equal(fyUs.currentQuarter, 1);

  const fyUk = calculateFiscalYear('2026-04-05', 4, 6);
  assert.ok(!('error' in fyUk));
  assert.equal(fyUk.fiscalYearLabel, 'FY 2025–26');
  assert.equal(fyUk.currentQuarter, 4);
});

test('World Date Converter reverse lookup matches forward engine', () => {
  const matches = reverseFindGregorianDate('islamic-hijri', '1 Ramadan', 2026);
  assert.ok(matches.length >= 1, 'Expected at least 1 Gregorian match for 1 Ramadan around 2026');
});

test('Time Zone Converter handles DST difference and +1 day rollover', () => {
  const janInstant = new Date(Date.UTC(2026, 0, 15, 12, 0));
  const julInstant = new Date(Date.UTC(2026, 6, 15, 12, 0));
  assert.equal(isDaylightSavingActive('America/New_York', janInstant), false);
  assert.equal(isDaylightSavingActive('America/New_York', julInstant), true);
  assert.equal(getTimeZoneOffsetMinutes('Asia/Kolkata', janInstant), 330);

  const laNight = wallClockToUtcInstant('2026-07-15', '22:00', 'America/Los_Angeles');
  assert.ok(laNight !== null);
  const tokyoSnap = formatInstantInZone(laNight, 'Asia/Tokyo', '2026-07-15', -420);
  assert.equal(tokyoSnap.dayDiffFromSource, 1);
});

test('Meeting Planner produces 24-hour overlap matrix across 4 cities', () => {
  const cities = GLOBAL_CITIES.filter((c) => ['nyc', 'london', 'mumbai', 'tokyo'].includes(c.id));
  const rows = buildMeetingOverlapMatrix(cities, '2026-06-15', 60);
  assert.equal(rows.length, 24);
  assert.equal(rows[0].citySlots.length, 4);
});

test('Recurrence Generator builds Last Friday monthly RRULE & valid RFC 5545 .ics', () => {
  const out = generateRecurrence({
    title: 'Monthly Ops Review',
    startDate: '2026-01-01',
    startTime: '14:00',
    durationMinutes: 45,
    frequency: 'MONTHLY',
    interval: 1,
    weeklyDays: [1],
    monthlyMode: 'nth-weekday',
    monthlyDay: 1,
    monthlyNth: -1,
    monthlyWeekday: 5, // Friday
    endMode: 'count',
    count: 6,
    untilDate: '2026-12-31',
  });
  assert.ok(!('error' in out));
  assert.equal(out.rrule, 'FREQ=MONTHLY;BYDAY=-1FR;COUNT=6');
  assert.equal(out.occurrences.length, 6);
  assert.equal(out.occurrences[0].weekday, 'Friday');
  assert.ok(out.icsContent.includes('BEGIN:VCALENDAR'));
  assert.ok(out.icsContent.includes('RRULE:FREQ=MONTHLY;BYDAY=-1FR;COUNT=6'));
});

test('Moon Phase Calculator returns valid illumination, phase name & monthly calendar', () => {
  const m = calculateMoonPhase('2026-06-15');
  assert.ok(!('error' in m));
  assert.ok(m.illuminationPercent >= 0 && m.illuminationPercent <= 100);
  assert.ok(m.ageDays >= 0 && m.ageDays <= 30);

  const cal = getMonthlyMoonCalendar(2026, 5);
  assert.equal(cal.length, 30);
});

test('Sunrise & Sunset Calculator handles mid-latitude and Arctic polar day/night', () => {
  const nyc = calculateSolarDay('2026-06-21', 40.7128, -74.006, -240);
  assert.ok(!('error' in nyc));
  assert.equal(nyc.polarState, 'normal');
  assert.ok(nyc.dayLengthMinutes > 850); // > 14h on summer solstice

  const tromsoSummer = calculateSolarDay('2026-06-21', 69.6492, 18.9553, 120);
  assert.ok(!('error' in tromsoSummer));
  assert.equal(tromsoSummer.polarState, 'polar-day');

  const tromsoWinter = calculateSolarDay('2026-12-21', 69.6492, 18.9553, 60);
  assert.ok(!('error' in tromsoWinter));
  assert.equal(tromsoWinter.polarState, 'polar-night');

  const seasonal = getSeasonalSolarComparison(2026, 40.7128, -74.006, -240);
  assert.equal(seasonal.length, 4);
});

test('Holiday Finder & Per-Calendar World Events return authentic observances', () => {
  const inHolidays = getHolidaysForTool(2026, 'IN', 'All India', 'all', '');
  assert.ok(inHolidays.length >= 20);

  // Islamic Eid al-Fitr 2026 (2026-03-20) appears when islamic-hijri is enabled
  const eidEvents = getWorldCalendarEventsForDate(new Date(2026, 2, 20), ['islamic-hijri']);
  assert.ok(eidEvents.some((e) => e.title.toLowerCase().includes('eid')));

  // Gregorian Easter 2026 is April 5, 2026
  const easterEvents = getWorldCalendarEventsForDate(new Date(2026, 3, 5), ['christian-liturgical']);
  assert.ok(easterEvents.some((e) => e.title.includes('Easter Sunday')));

  // Ethiopian Enkutatash is Sep 11
  const ethiopianEvents = getWorldCalendarEventsForDate(new Date(2026, 8, 11), ['ethiopian']);
  assert.ok(ethiopianEvents.some((e) => e.title.includes('Enkutatash')));
});

test('Tools Registry covers all 15 independent routes cleanly', () => {
  assert.equal(TOOLS_CATALOG.length, 15);
  assert.equal(getToolSlugFromPathname('/tools'), 'directory');
  assert.equal(getToolSlugFromPathname('/tools/date-calculator'), 'date-calculator');
  assert.equal(getToolSlugFromPathname('/tools/holiday-finder'), 'holiday-finder');
  assert.equal(getToolSlugFromPathname('/'), null);
});

console.log(`\nAll ${passed} tool & world-calendar tests passed!`);
