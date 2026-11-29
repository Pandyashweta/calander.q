import {
  WEEKDAY_FULL,
  daysInGregorianMonth,
  formatISODate,
  formatReadableDate,
  parseISODateStrict,
} from './dateService';

export type RecurrenceFrequency = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
export type MonthlyMode = 'day-of-month' | 'nth-weekday';
export type RecurrenceEndMode = 'count' | 'until';

export interface RecurrenceConfig {
  title: string;
  startDate: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  durationMinutes: number;
  frequency: RecurrenceFrequency;
  interval: number;
  weeklyDays: number[]; // 0=Sun..6=Sat
  monthlyMode: MonthlyMode;
  monthlyDay: number; // 1..31
  monthlyNth: 1 | 2 | 3 | 4 | -1; // -1 = last
  monthlyWeekday: number; // 0=Sun..6=Sat
  endMode: RecurrenceEndMode;
  count: number;
  untilDate: string; // YYYY-MM-DD
}

export interface RecurrenceOccurrence {
  index: number;
  isoDate: string;
  readableDate: string;
  weekday: string;
}

export interface RecurrenceOutput {
  rrule: string;
  humanSummary: string;
  occurrences: RecurrenceOccurrence[];
  icsContent: string;
}

const ICS_DAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];

function getNthWeekdayOfMonth(year: number, monthIndex0: number, weekday: number, nth: 1 | 2 | 3 | 4 | -1): Date | null {
  const maxDays = daysInGregorianMonth(year, monthIndex0);
  if (nth === -1) {
    for (let d = maxDays; d >= 1; d--) {
      const candidate = new Date(year, monthIndex0, d);
      if (candidate.getDay() === weekday) return candidate;
    }
    return null;
  }
  let hits = 0;
  for (let d = 1; d <= maxDays; d++) {
    const candidate = new Date(year, monthIndex0, d);
    if (candidate.getDay() === weekday) {
      hits++;
      if (hits === nth) return candidate;
    }
  }
  return null;
}

export function generateRecurrence(config: RecurrenceConfig): RecurrenceOutput | { error: string } {
  const start = parseISODateStrict(config.startDate);
  if (!start) return { error: 'Enter a valid start date.' };
  const interval = Math.max(1, Math.min(365, Math.trunc(config.interval || 1)));
  const maxCount = Math.max(1, Math.min(200, Math.trunc(config.count || 10)));

  let until: Date | null = null;
  if (config.endMode === 'until') {
    until = parseISODateStrict(config.untilDate);
    if (!until) return { error: 'Enter a valid end date.' };
    if (until.getTime() < start.getTime()) {
      return { error: 'End date must be on or after the start date.' };
    }
  }

  const rruleParts: string[] = [`FREQ=${config.frequency}`];
  if (interval > 1) rruleParts.push(`INTERVAL=${interval}`);

  const weeklySorted = Array.from(new Set(config.weeklyDays)).sort((a, b) => a - b);
  if (config.frequency === 'WEEKLY') {
    if (weeklySorted.length === 0) {
      return { error: 'Select at least one weekday for weekly recurrence.' };
    }
    rruleParts.push(`BYDAY=${weeklySorted.map((d) => ICS_DAYS[d]).join(',')}`);
  } else if (config.frequency === 'MONTHLY') {
    if (config.monthlyMode === 'day-of-month') {
      const dom = Math.max(1, Math.min(31, Math.trunc(config.monthlyDay || start.getDate())));
      rruleParts.push(`BYMONTHDAY=${dom}`);
    } else {
      rruleParts.push(`BYDAY=${config.monthlyNth}${ICS_DAYS[config.monthlyWeekday]}`);
    }
  }

  if (config.endMode === 'count') {
    rruleParts.push(`COUNT=${maxCount}`);
  } else if (until) {
    const uIso = formatISODate(until).replace(/-/g, '');
    rruleParts.push(`UNTIL=${uIso}T235959Z`);
  }

  const rrule = rruleParts.join(';');

  // Generate occurrences accurately up to 200 items
  const occurrences: RecurrenceOccurrence[] = [];
  const cap = config.endMode === 'count' ? maxCount : 200;
  const withinBounds = (d: Date) =>
    d.getTime() >= start.getTime() && (!until || d.getTime() <= until.getTime());

  const pushDate = (d: Date) => {
    if (occurrences.length >= cap) return;
    if (!withinBounds(d)) return;
    occurrences.push({
      index: occurrences.length + 1,
      isoDate: formatISODate(d),
      readableDate: formatReadableDate(d),
      weekday: WEEKDAY_FULL[d.getDay()],
    });
  };

  if (config.frequency === 'DAILY') {
    let cur = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    let guard = 0;
    while (occurrences.length < cap && guard < 2000) {
      if (until && cur.getTime() > until.getTime()) break;
      pushDate(cur);
      cur = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + interval);
      guard++;
    }
  } else if (config.frequency === 'WEEKLY') {
    // Walk week by week from the Sunday of start's week
    const startSunday = new Date(start.getFullYear(), start.getMonth(), start.getDate() - start.getDay());
    let weekStep = 0;
    while (occurrences.length < cap && weekStep < 500) {
      const weekBase = new Date(
        startSunday.getFullYear(),
        startSunday.getMonth(),
        startSunday.getDate() + weekStep * interval * 7
      );
      if (until && weekBase.getTime() > until.getTime()) break;
      for (const dow of weeklySorted) {
        const candidate = new Date(weekBase.getFullYear(), weekBase.getMonth(), weekBase.getDate() + dow);
        if (until && candidate.getTime() > until.getTime()) break;
        pushDate(candidate);
      }
      weekStep++;
    }
  } else if (config.frequency === 'MONTHLY') {
    let monthStep = 0;
    while (occurrences.length < cap && monthStep < 600) {
      const totalM = start.getFullYear() * 12 + start.getMonth() + monthStep * interval;
      const yr = Math.floor(totalM / 12);
      const mo = totalM % 12;
      let candidate: Date | null = null;
      if (config.monthlyMode === 'day-of-month') {
        const dom = Math.max(1, Math.min(31, Math.trunc(config.monthlyDay || start.getDate())));
        const maxD = daysInGregorianMonth(yr, mo);
        candidate = new Date(yr, mo, Math.min(dom, maxD));
      } else {
        candidate = getNthWeekdayOfMonth(yr, mo, config.monthlyWeekday, config.monthlyNth);
      }
      if (candidate) {
        if (until && candidate.getTime() > until.getTime()) break;
        pushDate(candidate);
      }
      monthStep++;
    }
  } else if (config.frequency === 'YEARLY') {
    let yrStep = 0;
    while (occurrences.length < cap && yrStep < 250) {
      const yr = start.getFullYear() + yrStep * interval;
      const maxD = daysInGregorianMonth(yr, start.getMonth());
      const candidate = new Date(yr, start.getMonth(), Math.min(start.getDate(), maxD));
      if (until && candidate.getTime() > until.getTime()) break;
      pushDate(candidate);
      yrStep++;
    }
  }

  // Human-readable summary
  const nthLabels: Record<number, string> = { 1: 'first', 2: 'second', 3: 'third', 4: 'fourth', [-1]: 'last' };
  let humanSummary = '';
  if (config.frequency === 'DAILY') {
    humanSummary = interval === 1 ? 'Every day' : `Every ${interval} days`;
  } else if (config.frequency === 'WEEKLY') {
    const dayNames = weeklySorted.map((d) => WEEKDAY_FULL[d]).join(', ');
    humanSummary = `${interval === 1 ? 'Every week' : `Every ${interval} weeks`} on ${dayNames}`;
  } else if (config.frequency === 'MONTHLY') {
    const base = interval === 1 ? 'Every month' : `Every ${interval} months`;
    humanSummary =
      config.monthlyMode === 'day-of-month'
        ? `${base} on day ${config.monthlyDay}`
        : `${base} on the ${nthLabels[config.monthlyNth]} ${WEEKDAY_FULL[config.monthlyWeekday]}`;
  } else {
    humanSummary = interval === 1 ? 'Every year' : `Every ${interval} years`;
  }
  humanSummary +=
    config.endMode === 'count'
      ? `, ${maxCount} times`
      : `, until ${config.untilDate}`;

  // Build valid RFC 5545 .ics file
  const [hh, mm] = (config.startTime || '09:00').split(':').map((v) => Number(v) || 0);
  const startDt = new Date(start.getFullYear(), start.getMonth(), start.getDate(), hh, mm, 0);
  const endDt = new Date(startDt.getTime() + Math.max(15, config.durationMinutes || 60) * 60000);
  const fmtIcsLocal = (dt: Date) =>
    `${dt.getFullYear()}${String(dt.getMonth() + 1).padStart(2, '0')}${String(dt.getDate()).padStart(2, '0')}T${String(dt.getHours()).padStart(2, '0')}${String(dt.getMinutes()).padStart(2, '0')}00`;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const safeTitle = (config.title.trim() || 'Recurring Event').replace(/[,;\\]/g, '\\$&');

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Calander.Q//Recurrence Generator//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:calander-q-rrule-${Date.now()}@calander.q`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${fmtIcsLocal(startDt)}`,
    `DTEND:${fmtIcsLocal(endDt)}`,
    `RRULE:${rrule}`,
    `SUMMARY:${safeTitle}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  return { rrule, humanSummary, occurrences, icsContent };
}
