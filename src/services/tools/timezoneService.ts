export interface GlobalCityTz {
  id: string;
  city: string;
  country: string;
  timezone: string;
  lat: number;
  lng: number;
}

export const GLOBAL_CITIES: GlobalCityTz[] = [
  { id: 'utc', city: 'UTC (Coordinated Universal Time)', country: 'Global', timezone: 'UTC', lat: 51.4769, lng: 0 },
  { id: 'nyc', city: 'New York', country: 'United States', timezone: 'America/New_York', lat: 40.7128, lng: -74.006 },
  { id: 'sf', city: 'San Francisco', country: 'United States', timezone: 'America/Los_Angeles', lat: 37.7749, lng: -122.4194 },
  { id: 'chicago', city: 'Chicago', country: 'United States', timezone: 'America/Chicago', lat: 41.8781, lng: -87.6298 },
  { id: 'denver', city: 'Denver', country: 'United States', timezone: 'America/Denver', lat: 39.7392, lng: -104.9903 },
  { id: 'honolulu', city: 'Honolulu', country: 'United States', timezone: 'Pacific/Honolulu', lat: 21.3069, lng: -157.8583 },
  { id: 'anchorage', city: 'Anchorage', country: 'United States', timezone: 'America/Anchorage', lat: 61.2181, lng: -149.9003 },
  { id: 'toronto', city: 'Toronto', country: 'Canada', timezone: 'America/Toronto', lat: 43.6532, lng: -79.3832 },
  { id: 'vancouver', city: 'Vancouver', country: 'Canada', timezone: 'America/Vancouver', lat: 49.2827, lng: -123.1207 },
  { id: 'mexico', city: 'Mexico City', country: 'Mexico', timezone: 'America/Mexico_City', lat: 19.4326, lng: -99.1332 },
  { id: 'saopaulo', city: 'São Paulo', country: 'Brazil', timezone: 'America/Sao_Paulo', lat: -23.5505, lng: -46.6333 },
  { id: 'buenosaires', city: 'Buenos Aires', country: 'Argentina', timezone: 'America/Argentina/Buenos_Aires', lat: -34.6037, lng: -58.3816 },
  { id: 'london', city: 'London', country: 'United Kingdom', timezone: 'Europe/London', lat: 51.5072, lng: -0.1276 },
  { id: 'dublin', city: 'Dublin', country: 'Ireland', timezone: 'Europe/Dublin', lat: 53.3498, lng: -6.2603 },
  { id: 'lisbon', city: 'Lisbon', country: 'Portugal', timezone: 'Europe/Lisbon', lat: 38.7223, lng: -9.1393 },
  { id: 'paris', city: 'Paris', country: 'France', timezone: 'Europe/Paris', lat: 48.8566, lng: 2.3522 },
  { id: 'berlin', city: 'Berlin', country: 'Germany', timezone: 'Europe/Berlin', lat: 52.52, lng: 13.405 },
  { id: 'amsterdam', city: 'Amsterdam', country: 'Netherlands', timezone: 'Europe/Amsterdam', lat: 52.3676, lng: 4.9041 },
  { id: 'zurich', city: 'Zurich', country: 'Switzerland', timezone: 'Europe/Zurich', lat: 47.3769, lng: 8.5417 },
  { id: 'madrid', city: 'Madrid', country: 'Spain', timezone: 'Europe/Madrid', lat: 40.4168, lng: -3.7038 },
  { id: 'rome', city: 'Rome', country: 'Italy', timezone: 'Europe/Rome', lat: 41.9028, lng: 12.4964 },
  { id: 'stockholm', city: 'Stockholm', country: 'Sweden', timezone: 'Europe/Stockholm', lat: 59.3293, lng: 18.0686 },
  { id: 'reykjavik', city: 'Reykjavík', country: 'Iceland', timezone: 'Atlantic/Reykjavik', lat: 64.1466, lng: -21.9426 },
  { id: 'tromso', city: 'Tromsø', country: 'Norway', timezone: 'Europe/Oslo', lat: 69.6492, lng: 18.9553 },
  { id: 'athens', city: 'Athens', country: 'Greece', timezone: 'Europe/Athens', lat: 37.9838, lng: 23.7275 },
  { id: 'istanbul', city: 'Istanbul', country: 'Turkey', timezone: 'Europe/Istanbul', lat: 41.0082, lng: 28.9784 },
  { id: 'cairo', city: 'Cairo', country: 'Egypt', timezone: 'Africa/Cairo', lat: 30.0444, lng: 31.2357 },
  { id: 'nairobi', city: 'Nairobi', country: 'Kenya', timezone: 'Africa/Nairobi', lat: -1.2921, lng: 36.8219 },
  { id: 'lagos', city: 'Lagos', country: 'Nigeria', timezone: 'Africa/Lagos', lat: 6.5244, lng: 3.3792 },
  { id: 'johannesburg', city: 'Johannesburg', country: 'South Africa', timezone: 'Africa/Johannesburg', lat: -26.2041, lng: 28.0473 },
  { id: 'jerusalem', city: 'Jerusalem', country: 'Israel', timezone: 'Asia/Jerusalem', lat: 31.7683, lng: 35.2137 },
  { id: 'riyadh', city: 'Riyadh', country: 'Saudi Arabia', timezone: 'Asia/Riyadh', lat: 24.7136, lng: 46.6753 },
  { id: 'dubai', city: 'Dubai', country: 'UAE', timezone: 'Asia/Dubai', lat: 25.2048, lng: 55.2708 },
  { id: 'tehran', city: 'Tehran', country: 'Iran', timezone: 'Asia/Tehran', lat: 35.6892, lng: 51.389 },
  { id: 'karachi', city: 'Karachi', country: 'Pakistan', timezone: 'Asia/Karachi', lat: 24.8607, lng: 67.0011 },
  { id: 'mumbai', city: 'Mumbai', country: 'India', timezone: 'Asia/Kolkata', lat: 19.076, lng: 72.8777 },
  { id: 'ahmedabad', city: 'Ahmedabad', country: 'India', timezone: 'Asia/Kolkata', lat: 23.0225, lng: 72.5714 },
  { id: 'delhi', city: 'New Delhi', country: 'India', timezone: 'Asia/Kolkata', lat: 28.6139, lng: 77.209 },
  { id: 'bengaluru', city: 'Bengaluru', country: 'India', timezone: 'Asia/Kolkata', lat: 12.9716, lng: 77.5946 },
  { id: 'kathmandu', city: 'Kathmandu', country: 'Nepal', timezone: 'Asia/Kathmandu', lat: 27.7172, lng: 85.324 },
  { id: 'dhaka', city: 'Dhaka', country: 'Bangladesh', timezone: 'Asia/Dhaka', lat: 23.8103, lng: 90.4125 },
  { id: 'bangkok', city: 'Bangkok', country: 'Thailand', timezone: 'Asia/Bangkok', lat: 13.7563, lng: 100.5018 },
  { id: 'jakarta', city: 'Jakarta', country: 'Indonesia', timezone: 'Asia/Jakarta', lat: -6.2088, lng: 106.8456 },
  { id: 'singapore', city: 'Singapore', country: 'Singapore', timezone: 'Asia/Singapore', lat: 1.3521, lng: 103.8198 },
  { id: 'hongkong', city: 'Hong Kong', country: 'China', timezone: 'Asia/Hong_Kong', lat: 22.3193, lng: 114.1694 },
  { id: 'shanghai', city: 'Shanghai', country: 'China', timezone: 'Asia/Shanghai', lat: 31.2304, lng: 121.4737 },
  { id: 'taipei', city: 'Taipei', country: 'Taiwan', timezone: 'Asia/Taipei', lat: 25.033, lng: 121.5654 },
  { id: 'seoul', city: 'Seoul', country: 'South Korea', timezone: 'Asia/Seoul', lat: 37.5665, lng: 126.978 },
  { id: 'tokyo', city: 'Tokyo', country: 'Japan', timezone: 'Asia/Tokyo', lat: 35.6762, lng: 139.6503 },
  { id: 'sydney', city: 'Sydney', country: 'Australia', timezone: 'Australia/Sydney', lat: -33.8688, lng: 151.2093 },
  { id: 'melbourne', city: 'Melbourne', country: 'Australia', timezone: 'Australia/Melbourne', lat: -37.8136, lng: 144.9631 },
  { id: 'auckland', city: 'Auckland', country: 'New Zealand', timezone: 'Pacific/Auckland', lat: -36.8485, lng: 174.7633 },
];

export function isValidIanaTimeZone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

export function getAllIanaTimeZones(): string[] {
  try {
    const supported = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf;
    if (typeof supported === 'function') {
      return ['UTC', ...supported('timeZone')];
    }
  } catch {
    // fallback below
  }
  return Array.from(new Set(GLOBAL_CITIES.map((c) => c.timezone)));
}

/**
 * Returns the UTC offset in minutes for a specific IANA timezone at a given UTC Date instant.
 * Positive values are east of UTC (e.g. Asia/Kolkata = +330, America/New_York EST = -300).
 */
export function getTimeZoneOffsetMinutes(tz: string, instant: Date): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(instant);

  const map: Record<string, number> = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = Number(p.value);
  }
  const asUtcMs = Date.UTC(
    map.year,
    map.month - 1,
    map.day,
    map.hour === 24 ? 0 : map.hour,
    map.minute,
    map.second
  );
  const roundedInstant = Math.floor(instant.getTime() / 1000) * 1000;
  return Math.round((asUtcMs - roundedInstant) / 60000);
}

export function formatUtcOffset(offsetMinutes: number): string {
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMinutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `UTC${sign}${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function isDaylightSavingActive(tz: string, instant: Date): boolean {
  const yr = instant.getUTCFullYear();
  const jan = getTimeZoneOffsetMinutes(tz, new Date(Date.UTC(yr, 0, 15, 12, 0)));
  const jul = getTimeZoneOffsetMinutes(tz, new Date(Date.UTC(yr, 6, 15, 12, 0)));
  if (jan === jul) return false;
  const standardOffset = Math.min(jan, jul);
  return getTimeZoneOffsetMinutes(tz, instant) > standardOffset;
}

/**
 * Converts a wall-clock date ("YYYY-MM-DD") and time ("HH:MM") in `sourceTz` into an exact UTC Date instant.
 * Performs two iterations to remain accurate right across DST spring-forward/fall-back boundaries.
 */
export function wallClockToUtcInstant(dateStr: string, timeStr: string, sourceTz: string): Date | null {
  const dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  const tm = /^(\d{1,2}):(\d{2})$/.exec(timeStr.trim());
  if (!dm || !tm) return null;
  const year = Number(dm[1]);
  const month = Number(dm[2]);
  const day = Number(dm[3]);
  const hour = Number(tm[1]);
  const minute = Number(tm[2]);
  if (month < 1 || month > 12 || day < 1 || day > 31 || hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    return null;
  }
  const naiveUtc = Date.UTC(year, month - 1, day, hour, minute, 0);
  const offset1 = getTimeZoneOffsetMinutes(sourceTz, new Date(naiveUtc));
  const guess1 = new Date(naiveUtc - offset1 * 60000);
  const offset2 = getTimeZoneOffsetMinutes(sourceTz, guess1);
  return new Date(naiveUtc - offset2 * 60000);
}

export interface ZoneConversionSnapshot {
  timezone: string;
  localTime12: string;
  localTime24: string;
  localDateFormatted: string;
  isoDate: string;
  offsetMinutes: number;
  offsetLabel: string;
  dstActive: boolean;
  dayDiffFromSource: number; // -1, 0, +1
  hourDiffFromSource: number;
  localHour: number;
}

export function formatInstantInZone(
  instant: Date,
  tz: string,
  sourceIsoDate?: string,
  sourceOffsetMinutes?: number
): ZoneConversionSnapshot {
  const offsetMinutes = getTimeZoneOffsetMinutes(tz, instant);
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(instant);
  const m: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== 'literal') m[p.type] = p.value;
  }
  const isoDate = `${m.year}-${m.month}-${m.day}`;
  const localHour = Number(m.hour) === 24 ? 0 : Number(m.hour);

  const localTime12 = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(instant);

  const localTime24 = `${String(localHour).padStart(2, '0')}:${m.minute}`;
  const localDateFormatted = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(instant);

  let dayDiffFromSource = 0;
  if (sourceIsoDate) {
    const [sy, sm, sd] = sourceIsoDate.split('-').map(Number);
    const [ty, tm, td] = isoDate.split('-').map(Number);
    dayDiffFromSource = Math.round(
      (Date.UTC(ty, tm - 1, td) - Date.UTC(sy, sm - 1, sd)) / 86400000
    );
  }

  const hourDiffFromSource =
    sourceOffsetMinutes !== undefined
      ? Number(((offsetMinutes - sourceOffsetMinutes) / 60).toFixed(2))
      : 0;

  return {
    timezone: tz,
    localTime12,
    localTime24,
    localDateFormatted,
    isoDate,
    offsetMinutes,
    offsetLabel: formatUtcOffset(offsetMinutes),
    dstActive: isDaylightSavingActive(tz, instant),
    dayDiffFromSource,
    hourDiffFromSource,
    localHour,
  };
}

// ==================== MEETING PLANNER MATRIX ====================

export type SlotSuitability = 'ideal' | 'stretched' | 'unavailable';

export interface MeetingCitySlot {
  cityId: string;
  cityName: string;
  timezone: string;
  startLabel: string;
  endLabel: string;
  dayShift: number;
  suitability: SlotSuitability;
  offsetLabel: string;
}

export interface MeetingHourRow {
  utcHour: number;
  instantUtc: Date;
  score: number;
  allBusiness: boolean;
  allReasonable: boolean;
  citySlots: MeetingCitySlot[];
}

export function classifyLocalHour(hour: number): SlotSuitability {
  if (hour >= 9 && hour < 17) return 'ideal';
  if ((hour >= 7 && hour < 9) || (hour >= 17 && hour < 21)) return 'stretched';
  return 'unavailable';
}

export function buildMeetingOverlapMatrix(
  cities: GlobalCityTz[],
  dateStr: string,
  durationMinutes: number
): MeetingHourRow[] {
  const dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!dm || cities.length === 0) return [];
  const y = Number(dm[1]);
  const m = Number(dm[2]);
  const d = Number(dm[3]);

  const rows: MeetingHourRow[] = [];
  for (let utcHour = 0; utcHour < 24; utcHour++) {
    const startInstant = new Date(Date.UTC(y, m - 1, d, utcHour, 0, 0));
    const endInstant = new Date(startInstant.getTime() + durationMinutes * 60000);

    let score = 0;
    let allBusiness = true;
    let allReasonable = true;

    const citySlots: MeetingCitySlot[] = cities.map((city) => {
      const startSnap = formatInstantInZone(startInstant, city.timezone, dateStr);
      const endSnap = formatInstantInZone(endInstant, city.timezone, dateStr);
      const suit = classifyLocalHour(startSnap.localHour);
      if (suit === 'ideal') score += 3;
      else if (suit === 'stretched') {
        score += 1;
        allBusiness = false;
      } else {
        score -= 4;
        allBusiness = false;
        allReasonable = false;
      }
      return {
        cityId: city.id,
        cityName: city.city,
        timezone: city.timezone,
        startLabel: startSnap.localTime12,
        endLabel: endSnap.localTime12,
        dayShift: startSnap.dayDiffFromSource,
        suitability: suit,
        offsetLabel: startSnap.offsetLabel,
      };
    });

    rows.push({
      utcHour,
      instantUtc: startInstant,
      score,
      allBusiness,
      allReasonable,
      citySlots,
    });
  }
  return rows;
}
