import { daysInGregorianMonth, formatISODate, parseISODateStrict } from './dateService';

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;
const SYNODIC_MONTH = 29.530588853;
// Reference New Moon: 2000-01-06 18:14 UTC (Meeus)
const NEW_MOON_EPOCH_MS = Date.UTC(2000, 0, 6, 18, 14, 0);

// ==================== MOON PHASE CALCULATOR ====================

export interface MoonPhaseDetails {
  date: Date;
  isoDate: string;
  phaseName: string;
  phaseFraction: number; // 0..1 (0=New, 0.5=Full)
  illuminationPercent: number; // 0..100
  ageDays: number; // 0..29.53
  isWaxing: boolean;
  distanceKm: number;
  nextNewMoon: Date;
  nextFirstQuarter: Date;
  nextFullMoon: Date;
  nextLastQuarter: Date;
  approxMoonrise: string;
  approxMoonset: string;
}

export function getPhaseNameFromFraction(f: number): string {
  if (f < 0.025 || f >= 0.975) return 'New Moon';
  if (f < 0.225) return 'Waxing Crescent';
  if (f < 0.275) return 'First Quarter';
  if (f < 0.475) return 'Waxing Gibbous';
  if (f < 0.525) return 'Full Moon';
  if (f < 0.725) return 'Waning Gibbous';
  if (f < 0.775) return 'Last Quarter';
  return 'Waning Crescent';
}

function normalizePhase(f: number): number {
  return ((f % 1) + 1) % 1;
}

function formatMinutesClock(totalMinutes: number): string {
  const mNorm = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(mNorm / 60);
  const min = mNorm % 60;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${String(min).padStart(2, '0')} ${suffix}`;
}

export function calculateMoonPhase(
  dateStr: string,
  lat: number = 28.6139,
  lng: number = 77.209
): MoonPhaseDetails | { error: string } {
  const d = parseISODateStrict(dateStr);
  if (!d) return { error: 'Enter a valid date.' };

  // Evaluate at local solar noon approximation in UTC
  const instantMs = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 12, 0, 0) - (lng / 15) * 3600000;
  const daysSinceEpoch = (instantMs - NEW_MOON_EPOCH_MS) / 86400000;
  const rawCycles = daysSinceEpoch / SYNODIC_MONTH;
  const phaseFraction = normalizePhase(rawCycles);
  const ageDays = Number((phaseFraction * SYNODIC_MONTH).toFixed(2));
  const phaseAngle = phaseFraction * 2 * Math.PI;
  const illuminationPercent = Number((((1 - Math.cos(phaseAngle)) / 2) * 100).toFixed(1));
  const isWaxing = phaseFraction < 0.5;

  // Approximate Earth-Moon distance via anomalistic cycle (27.55455 days)
  const anomalisticPhase = normalizePhase((daysSinceEpoch + 13.5) / 27.55455);
  const distanceKm = Math.round(384400 - 21000 * Math.cos(anomalisticPhase * 2 * Math.PI));

  const nextMilestone = (targetFrac: number): Date => {
    let delta = targetFrac - phaseFraction;
    if (delta <= 0.005) delta += 1;
    const ms = instantMs + delta * SYNODIC_MONTH * 86400000;
    const dt = new Date(ms);
    return new Date(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
  };

  // Location-adjusted approximate moonrise & moonset based on solar rise + lunar phase lag (~48.8 min/day)
  const solar = calculateSolarDay(dateStr, lat, lng, Math.round(lng / 15) * 60);
  const baseSunriseMin =
    !('error' in solar) && solar.sunriseMinutes !== null ? solar.sunriseMinutes : 360;
  const baseSunsetMin =
    !('error' in solar) && solar.sunsetMinutes !== null ? solar.sunsetMinutes : 1080;
  const lagMinutes = phaseFraction * 1440;
  const approxMoonrise = formatMinutesClock(baseSunriseMin + lagMinutes);
  const approxMoonset = formatMinutesClock(baseSunsetMin + lagMinutes);

  return {
    date: d,
    isoDate: formatISODate(d),
    phaseName: getPhaseNameFromFraction(phaseFraction),
    phaseFraction,
    illuminationPercent,
    ageDays,
    isWaxing,
    distanceKm,
    nextNewMoon: nextMilestone(0),
    nextFirstQuarter: nextMilestone(0.25),
    nextFullMoon: nextMilestone(0.5),
    nextLastQuarter: nextMilestone(0.75),
    approxMoonrise,
    approxMoonset,
  };
}

export interface MonthlyMoonDay {
  day: number;
  isoDate: string;
  phaseName: string;
  phaseFraction: number;
  illuminationPercent: number;
  isMajorPhase: boolean;
}

export function getMonthlyMoonCalendar(year: number, monthIndex0: number): MonthlyMoonDay[] {
  const count = daysInGregorianMonth(year, monthIndex0);
  const days: MonthlyMoonDay[] = [];
  for (let day = 1; day <= count; day++) {
    const iso = `${year}-${String(monthIndex0 + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const m = calculateMoonPhase(iso);
    if (!('error' in m)) {
      const major =
        m.phaseName === 'New Moon' ||
        m.phaseName === 'First Quarter' ||
        m.phaseName === 'Full Moon' ||
        m.phaseName === 'Last Quarter';
      days.push({
        day,
        isoDate: iso,
        phaseName: m.phaseName,
        phaseFraction: m.phaseFraction,
        illuminationPercent: m.illuminationPercent,
        isMajorPhase: major,
      });
    }
  }
  return days;
}

// ==================== SUNRISE, SUNSET & TWILIGHT (NOAA ALGORITHM) ====================

export interface SolarDayResult {
  isoDate: string;
  lat: number;
  lng: number;
  polarState: 'normal' | 'polar-day' | 'polar-night';
  sunrise: string;
  sunset: string;
  solarNoon: string;
  dayLength: string;
  dayLengthMinutes: number;
  sunriseMinutes: number | null;
  sunsetMinutes: number | null;
  civilDawn: string;
  civilDusk: string;
  nauticalDawn: string;
  nauticalDusk: string;
  astronomicalDawn: string;
  astronomicalDusk: string;
  morningGoldenHour: string;
  eveningGoldenHour: string;
  morningBlueHour: string;
  eveningBlueHour: string;
  solarDeclinationDeg: number;
}

function julianDayFromDate(y: number, m: number, d: number): number {
  const a = Math.floor((14 - m) / 12);
  const yr = y + 4800 - a;
  const mo = m + 12 * a - 3;
  return (
    d +
    Math.floor((153 * mo + 2) / 5) +
    365 * yr +
    Math.floor(yr / 4) -
    Math.floor(yr / 100) +
    Math.floor(yr / 400) -
    32045
  );
}

function hourAngleForZenith(latRad: number, declRad: number, zenithDeg: number): number | 'above' | 'below' {
  const cosH =
    Math.cos(zenithDeg * DEG2RAD) / (Math.cos(latRad) * Math.cos(declRad)) -
    Math.tan(latRad) * Math.tan(declRad);
  if (cosH < -1) return 'above'; // Sun stays above altitude all day
  if (cosH > 1) return 'below'; // Sun stays below altitude all day
  return Math.acos(cosH) * RAD2DEG; // degrees
}

export function calculateSolarDay(
  dateStr: string,
  lat: number,
  lng: number,
  tzOffsetMinutes: number
): SolarDayResult | { error: string } {
  const d = parseISODateStrict(dateStr);
  if (!d) return { error: 'Enter a valid date.' };
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
    return { error: 'Latitude must be between -90° and +90°.' };
  }
  if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
    return { error: 'Longitude must be between -180° and +180°.' };
  }

  const jd = julianDayFromDate(d.getFullYear(), d.getMonth() + 1, d.getDate());
  const T = (jd - 2451545.0) / 36525.0;

  // NOAA Solar Equations
  const L0 = (280.46646 + T * (36000.76983 + 0.0003032 * T)) % 360;
  const M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);

  const sinM = Math.sin(M * DEG2RAD);
  const sin2M = Math.sin(2 * M * DEG2RAD);
  const sin3M = Math.sin(3 * M * DEG2RAD);

  const C =
    sinM * (1.914602 - T * (0.004817 + 0.000014 * T)) +
    sin2M * (0.019993 - 0.000101 * T) +
    sin3M * 0.000289;

  const trueLong = L0 + C;
  const omega = 125.04 - 1934.136 * T;
  const lambda = trueLong - 0.00569 - 0.00478 * Math.sin(omega * DEG2RAD);

  const obliqMean =
    23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
  const obliqCorr = obliqMean + 0.00256 * Math.cos(omega * DEG2RAD);

  const declRad = Math.asin(Math.sin(obliqCorr * DEG2RAD) * Math.sin(lambda * DEG2RAD));
  const yVal = Math.pow(Math.tan((obliqCorr / 2) * DEG2RAD), 2);

  const eqTimeMinutes =
    4 *
    RAD2DEG *
    (yVal * Math.sin(2 * L0 * DEG2RAD) -
      2 * e * sinM +
      4 * e * yVal * sinM * Math.cos(2 * L0 * DEG2RAD) -
      0.5 * yVal * yVal * Math.sin(4 * L0 * DEG2RAD) -
      1.25 * e * e * sin2M);

  const solarNoonMinutes = 720 - 4 * lng - eqTimeMinutes + tzOffsetMinutes;
  const latRad = lat * DEG2RAD;

  const solvePair = (zenithDeg: number): { rise: number | null; set: number | null; state: 'normal' | 'above' | 'below' } => {
    const ha = hourAngleForZenith(latRad, declRad, zenithDeg);
    if (ha === 'above') return { rise: null, set: null, state: 'above' };
    if (ha === 'below') return { rise: null, set: null, state: 'below' };
    return {
      rise: solarNoonMinutes - ha * 4,
      set: solarNoonMinutes + ha * 4,
      state: 'normal',
    };
  };

  const sun = solvePair(90.833);
  const civil = solvePair(96);
  const nautical = solvePair(102);
  const astro = solvePair(108);
  const goldLow = solvePair(94); // -4 deg
  const goldHigh = solvePair(84); // +6 deg

  let polarState: 'normal' | 'polar-day' | 'polar-night' = 'normal';
  let dayLengthMinutes = 0;
  if (sun.state === 'above') {
    polarState = 'polar-day';
    dayLengthMinutes = 1440;
  } else if (sun.state === 'below') {
    polarState = 'polar-night';
    dayLengthMinutes = 0;
  } else if (sun.rise !== null && sun.set !== null) {
    dayLengthMinutes = Math.max(0, Math.round(sun.set - sun.rise));
  }

  const dlH = Math.floor(dayLengthMinutes / 60);
  const dlM = dayLengthMinutes % 60;
  const dayLength = `${dlH}h ${String(dlM).padStart(2, '0')}m`;

  const fmtOrState = (val: number | null, state: 'normal' | 'above' | 'below', aboveTxt: string, belowTxt: string) => {
    if (val !== null) return formatMinutesClock(val);
    return state === 'above' ? aboveTxt : belowTxt;
  };

  const fmtWindow = (a: number | null, b: number | null) => {
    if (a === null || b === null) return 'N/A (Polar latitude)';
    return `${formatMinutesClock(a)} – ${formatMinutesClock(b)}`;
  };

  return {
    isoDate: formatISODate(d),
    lat,
    lng,
    polarState,
    sunrise: fmtOrState(sun.rise, sun.state, 'Midnight Sun (24h)', 'Polar Night (No sunrise)'),
    sunset: fmtOrState(sun.set, sun.state, 'Midnight Sun (24h)', 'Polar Night (No sunset)'),
    solarNoon: formatMinutesClock(solarNoonMinutes),
    dayLength,
    dayLengthMinutes,
    sunriseMinutes: sun.rise,
    sunsetMinutes: sun.set,
    civilDawn: fmtOrState(civil.rise, civil.state, 'All-night twilight', 'No civil twilight'),
    civilDusk: fmtOrState(civil.set, civil.state, 'All-night twilight', 'No civil twilight'),
    nauticalDawn: fmtOrState(nautical.rise, nautical.state, 'All-night twilight', 'No nautical twilight'),
    nauticalDusk: fmtOrState(nautical.set, nautical.state, 'All-night twilight', 'No nautical twilight'),
    astronomicalDawn: fmtOrState(astro.rise, astro.state, 'No true night', 'All-day night'),
    astronomicalDusk: fmtOrState(astro.set, astro.state, 'No true night', 'All-day night'),
    morningGoldenHour: fmtWindow(goldLow.rise, goldHigh.rise),
    eveningGoldenHour: fmtWindow(goldHigh.set, goldLow.set),
    morningBlueHour: fmtWindow(civil.rise, goldLow.rise),
    eveningBlueHour: fmtWindow(goldLow.set, civil.set),
    solarDeclinationDeg: Number((declRad * RAD2DEG).toFixed(2)),
  };
}

export interface SeasonalSolarComparison {
  label: string;
  isoDate: string;
  sunrise: string;
  sunset: string;
  dayLength: string;
}

export function getSeasonalSolarComparison(
  year: number,
  lat: number,
  lng: number,
  tzOffsetMinutes: number
): SeasonalSolarComparison[] {
  const milestones = [
    { label: 'March Equinox', iso: `${year}-03-20` },
    { label: 'June Solstice', iso: `${year}-06-21` },
    { label: 'September Equinox', iso: `${year}-09-22` },
    { label: 'December Solstice', iso: `${year}-12-21` },
  ];
  return milestones.map((m) => {
    const res = calculateSolarDay(m.iso, lat, lng, tzOffsetMinutes);
    if ('error' in res) {
      return { label: m.label, isoDate: m.iso, sunrise: '—', sunset: '—', dayLength: '—' };
    }
    return {
      label: m.label,
      isoDate: m.iso,
      sunrise: res.sunrise,
      sunset: res.sunset,
      dayLength: res.dayLength,
    };
  });
}
