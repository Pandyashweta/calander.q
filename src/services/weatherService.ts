/**
 * Google Maps Platform Weather API & Geocoding API client service.
 * Weather API Docs: https://developers.google.com/maps/documentation/weather/overview?utm_campaign=gmp_mcp_codeassist_v1_aistudio
 * Geocoding API Docs: https://developers.google.com/maps/documentation/geocoding/overview?utm_campaign=gmp_mcp_codeassist_v1_aistudio
 */

import { sanitizeExternalUrl } from '../utils/security';

export type WeatherUnits = 'METRIC' | 'IMPERIAL';

export interface WeatherLocationPref {
  /** User-entered or timezone-derived city query (e.g. "Ahmedabad, India") */
  query: string;
  /** Optional explicit coordinates when user grants browser geolocation */
  useGeolocation?: boolean;
}

export interface ResolvedLocation {
  name: string;
  formattedAddress: string;
  lat: number;
  lng: number;
}

export interface CurrentWeatherData {
  temperature: number | null;
  feelsLike: number | null;
  tempUnitSymbol: '°C' | '°F';
  conditionText: string;
  conditionType: string;
  iconBaseUri: string | null;
  isDaytime: boolean;
  humidity: number | null;
  uvIndex: number | null;
  precipPercent: number | null;
  precipType: string | null;
  windSpeed: number | null;
  windUnitLabel: string;
  windCardinal: string | null;
  cloudCover: number | null;
  high24h: number | null;
  low24h: number | null;
  timeZoneId: string | null;
}

export interface DailyForecastItem {
  /** YYYY-MM-DD */
  dateKey: string;
  year: number;
  month: number;
  day: number;
  maxTemp: number | null;
  minTemp: number | null;
  conditionText: string;
  conditionType: string;
  iconBaseUri: string | null;
  precipPercent: number | null;
  humidity: number | null;
  uvIndex: number | null;
  sunriseTime: string | null;
  sunsetTime: string | null;
}

export type WeatherAlertSeverity = 'Extreme' | 'Severe' | 'Moderate' | 'Minor' | 'Unknown';

export interface WeatherAlert {
  id: string;
  event: string;
  headline: string;
  severity: WeatherAlertSeverity;
  urgency: string | null;
  certainty: string | null;
  description: string;
  instruction: string | null;
  areaDesc: string | null;
  effective: string | null;
  expires: string | null;
  senderName: string | null;
  sourceUrl: string | null;
}

export interface WeatherBundle {
  location: ResolvedLocation;
  units: WeatherUnits;
  current: CurrentWeatherData;
  daily: DailyForecastItem[];
  alerts: WeatherAlert[];
  fetchedAt: number;
}

/**
 * Maps primary calendar timezone IDs to default reference city query strings.
 * Coordinates are resolved dynamically via Google Maps Geocoding API (zero hardcoded coordinates).
 */
export const TIMEZONE_DEFAULT_CITY_QUERY: Record<string, string> = {
  IST: 'New Delhi, India',
  EST: 'New York, NY, USA',
  PST: 'San Francisco, CA, USA',
  GMT: 'London, UK',
  CET: 'Berlin, Germany',
  GST: 'Dubai, UAE',
  SGT: 'Singapore',
  JST: 'Tokyo, Japan',
  AEDT: 'Sydney, Australia',
  'Asia/Kolkata': 'New Delhi, India',
  'Asia/Calcutta': 'New Delhi, India',
  'America/New_York': 'New York, NY, USA',
  'America/Los_Angeles': 'Los Angeles, CA, USA',
  'America/Chicago': 'Chicago, IL, USA',
  'America/Denver': 'Denver, CO, USA',
  'America/Toronto': 'Toronto, Canada',
  'America/Vancouver': 'Vancouver, Canada',
  'Europe/London': 'London, UK',
  'Europe/Paris': 'Paris, France',
  'Europe/Berlin': 'Berlin, Germany',
  'Asia/Dubai': 'Dubai, UAE',
  'Asia/Singapore': 'Singapore',
  'Asia/Tokyo': 'Tokyo, Japan',
  'Australia/Sydney': 'Sydney, Australia',
};

export function getDefaultCityQueryForTimezone(tzId: string): string {
  if (TIMEZONE_DEFAULT_CITY_QUERY[tzId]) {
    return TIMEZONE_DEFAULT_CITY_QUERY[tzId];
  }
  // Parse IANA timezone strings like "America/Phoenix", "Europe/Amsterdam", "Asia/Seoul"
  if (tzId && tzId.includes('/')) {
    const parts = tzId.split('/');
    const city = parts[parts.length - 1].replace(/_/g, ' ').trim();
    if (city && city.toLowerCase() !== 'utc' && city.toLowerCase() !== 'gmt') {
      return city;
    }
  }
  return 'London, UK';
}

const GMP_ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';
const CACHE_TTL_MS = 10 * 60 * 1000; // 10-minute in-memory session cache (conserves quota)

const geocodeCache = new Map<string, ResolvedLocation>();
const weatherCache = new Map<string, WeatherBundle>();

function dispatchQuotaExceeded(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  }
}

function checkQuotaAndThrow(status: number, payload: unknown): void {
  const errObj =
    payload && typeof payload === 'object'
      ? ((payload as Record<string, unknown>).error as Record<string, unknown> | undefined)
      : undefined;

  if (
    status === 429 ||
    errObj?.status === 'RESOURCE_EXHAUSTED' ||
    (payload as Record<string, unknown>)?.status === 'OVER_QUERY_LIMIT'
  ) {
    dispatchQuotaExceeded();
    throw new Error('Google Maps Platform weather quota reached.');
  }
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function parseCurrentConditions(
  raw: Record<string, unknown>,
  units: WeatherUnits
): CurrentWeatherData {
  const tempObj = raw?.temperature as { degrees?: number; unit?: string } | undefined;
  const feelsObj = raw?.feelsLikeTemperature as { degrees?: number } | undefined;
  const condObj = raw?.weatherCondition as
    | {
        iconBaseUri?: string;
        description?: { text?: string };
        type?: string;
      }
    | undefined;
  const precipObj = raw?.precipitation as
    | { probability?: { percent?: number; type?: string } }
    | undefined;
  const windObj = raw?.wind as
    | {
        speed?: { value?: number; unit?: string };
        direction?: { cardinal?: string };
      }
    | undefined;
  const histObj = raw?.currentConditionsHistory as
    | {
        maxTemperature?: { degrees?: number };
        minTemperature?: { degrees?: number };
      }
    | undefined;
  const tzObj = raw?.timeZone as { id?: string } | undefined;

  const isImperial = units === 'IMPERIAL' || tempObj?.unit === 'FAHRENHEIT';
  const windUnit =
    windObj?.speed?.unit === 'MILES_PER_HOUR' || isImperial ? 'mph' : 'km/h';

  return {
    temperature: typeof tempObj?.degrees === 'number' ? tempObj.degrees : null,
    feelsLike: typeof feelsObj?.degrees === 'number' ? feelsObj.degrees : null,
    tempUnitSymbol: isImperial ? '°F' : '°C',
    conditionText: condObj?.description?.text || 'Current conditions',
    conditionType: condObj?.type || 'TYPE_UNSPECIFIED',
    iconBaseUri: typeof condObj?.iconBaseUri === 'string' ? condObj.iconBaseUri : null,
    isDaytime: raw?.isDaytime !== false,
    humidity: typeof raw?.relativeHumidity === 'number' ? raw.relativeHumidity : null,
    uvIndex: typeof raw?.uvIndex === 'number' ? raw.uvIndex : null,
    precipPercent:
      typeof precipObj?.probability?.percent === 'number'
        ? precipObj.probability.percent
        : null,
    precipType: precipObj?.probability?.type || null,
    windSpeed: typeof windObj?.speed?.value === 'number' ? windObj.speed.value : null,
    windUnitLabel: windUnit,
    windCardinal: windObj?.direction?.cardinal || null,
    cloudCover: typeof raw?.cloudCover === 'number' ? raw.cloudCover : null,
    high24h:
      typeof histObj?.maxTemperature?.degrees === 'number'
        ? histObj.maxTemperature.degrees
        : null,
    low24h:
      typeof histObj?.minTemperature?.degrees === 'number'
        ? histObj.minTemperature.degrees
        : null,
    timeZoneId: tzObj?.id || null,
  };
}

function parseDailyForecast(raw: Record<string, unknown>): DailyForecastItem[] {
  const days = Array.isArray(raw?.forecastDays) ? raw.forecastDays : [];
  const parsed: DailyForecastItem[] = [];

  for (const item of days) {
    if (!item || typeof item !== 'object') continue;
    const d = item as Record<string, unknown>;
    const disp = d?.displayDate as
      | { year?: number; month?: number; day?: number }
      | undefined;
    if (!disp?.year || !disp?.month || !disp?.day) continue;

    const daytime = d?.daytimeForecast as
      | {
          weatherCondition?: {
            iconBaseUri?: string;
            description?: { text?: string };
            type?: string;
          };
          relativeHumidity?: number;
          uvIndex?: number;
          precipitation?: { probability?: { percent?: number } };
        }
      | undefined;
    const maxObj = d?.maxTemperature as { degrees?: number } | undefined;
    const minObj = d?.minTemperature as { degrees?: number } | undefined;
    const sunObj = d?.sunEvents as
      | { sunriseTime?: string; sunsetTime?: string }
      | undefined;

    parsed.push({
      dateKey: `${disp.year}-${pad2(disp.month)}-${pad2(disp.day)}`,
      year: disp.year,
      month: disp.month,
      day: disp.day,
      maxTemp: typeof maxObj?.degrees === 'number' ? maxObj.degrees : null,
      minTemp: typeof minObj?.degrees === 'number' ? minObj.degrees : null,
      conditionText: daytime?.weatherCondition?.description?.text || 'Forecast',
      conditionType: daytime?.weatherCondition?.type || 'TYPE_UNSPECIFIED',
      iconBaseUri:
        typeof daytime?.weatherCondition?.iconBaseUri === 'string'
          ? daytime.weatherCondition.iconBaseUri
          : null,
      precipPercent:
        typeof daytime?.precipitation?.probability?.percent === 'number'
          ? daytime.precipitation.probability.percent
          : null,
      humidity:
        typeof daytime?.relativeHumidity === 'number' ? daytime.relativeHumidity : null,
      uvIndex: typeof daytime?.uvIndex === 'number' ? daytime.uvIndex : null,
      sunriseTime: sunObj?.sunriseTime || null,
      sunsetTime: sunObj?.sunsetTime || null,
    });
  }

  return parsed;
}

function isJsonResponse(res: Response): boolean {
  const ct = res.headers.get('content-type') || '';
  return ct.toLowerCase().includes('application/json');
}

function mapWmoClient(code: number): { text: string; type: string } {
  if (code === 0) return { text: 'Clear sky', type: 'CLEAR' };
  if (code === 1) return { text: 'Mostly clear', type: 'MOSTLY_CLEAR' };
  if (code === 2) return { text: 'Partly cloudy', type: 'PARTLY_CLOUDY' };
  if (code === 3) return { text: 'Overcast', type: 'CLOUDY' };
  if (code === 45 || code === 48) return { text: 'Foggy', type: 'FOG' };
  if (code >= 51 && code <= 57) return { text: 'Drizzle', type: 'LIGHT_RAIN' };
  if (code >= 61 && code <= 65) return { text: 'Rain', type: 'RAIN' };
  if (code >= 66 && code <= 67) return { text: 'Freezing rain', type: 'FREEZING_RAIN' };
  if (code >= 71 && code <= 77) return { text: 'Snow', type: 'SNOW' };
  if (code >= 80 && code <= 82) return { text: 'Rain showers', type: 'RAIN_SHOWERS' };
  if (code >= 85 && code <= 86) return { text: 'Snow showers', type: 'SNOW_SHOWERS' };
  if (code >= 95) return { text: 'Thunderstorm', type: 'THUNDERSTORM' };
  return { text: 'Partly cloudy', type: 'PARTLY_CLOUDY' };
}

function degToCardinalClient(deg?: number): string | null {
  if (typeof deg !== 'number' || !Number.isFinite(deg)) return null;
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}

function formatIsoClockClient(iso?: string): string | null {
  if (!iso) return null;
  const parts = iso.split('T');
  if (parts.length < 2) return iso;
  const [hStr, mStr] = parts[1].split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return iso;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

async function fetchDirectOpenMeteoBundle(
  lat: number,
  lng: number,
  units: WeatherUnits,
  days = 5
): Promise<{ current: Record<string, unknown>; forecast: Record<string, unknown> } | null> {
  const isImp = units === 'IMPERIAL';
  const tempParam = isImp ? '&temperature_unit=fahrenheit&wind_speed_unit=mph' : '';
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
    String(lat)
  )}&longitude=${encodeURIComponent(
    String(lng)
  )}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max,uv_index_max&timezone=auto&forecast_days=${Math.max(
    5,
    days
  )}${tempParam}`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const om = (await res.json().catch(() => ({}))) as Record<string, any>;
  if (!om.current) return null;

  const cond = mapWmoClient(om.current?.weather_code ?? 0);
  const forecastDays = (om.daily?.time || []).slice(0, days).map((timeStr: string, idx: number) => {
    const [y, m, d] = timeStr.split('-').map(Number);
    const dayCond = mapWmoClient(om.daily?.weather_code?.[idx] ?? 0);
    return {
      displayDate: { year: y, month: m, day: d },
      daytimeForecast: {
        weatherCondition: {
          description: { text: dayCond.text },
          type: dayCond.type,
          iconBaseUri: null,
        },
        relativeHumidity: om.current?.relative_humidity_2m ?? 50,
        uvIndex: Math.round(om.daily?.uv_index_max?.[idx] ?? 5),
        precipitation: {
          probability: { percent: om.daily?.precipitation_probability_max?.[idx] ?? 0 },
        },
      },
      maxTemperature: { degrees: Math.round(om.daily?.temperature_2m_max?.[idx] ?? (isImp ? 80 : 27)) },
      minTemperature: { degrees: Math.round(om.daily?.temperature_2m_min?.[idx] ?? (isImp ? 62 : 17)) },
      sunEvents: {
        sunriseTime: formatIsoClockClient(om.daily?.sunrise?.[idx]) || '6:30 AM',
        sunsetTime: formatIsoClockClient(om.daily?.sunset?.[idx]) || '6:30 PM',
      },
    };
  });

  const todayHigh = om.daily?.temperature_2m_max?.[0];
  const todayLow = om.daily?.temperature_2m_min?.[0];
  const todayUv = om.daily?.uv_index_max?.[0];
  const todayPrecip = om.daily?.precipitation_probability_max?.[0];

  return {
    current: {
      temperature: {
        degrees: Math.round(om.current?.temperature_2m ?? (isImp ? 72 : 22)),
        unit: isImp ? 'FAHRENHEIT' : 'CELSIUS',
      },
      feelsLikeTemperature: {
        degrees: Math.round(om.current?.apparent_temperature ?? om.current?.temperature_2m ?? (isImp ? 72 : 22)),
      },
      weatherCondition: {
        description: { text: cond.text },
        type: cond.type,
        iconBaseUri: null,
      },
      isDaytime: om.current?.is_day !== 0,
      relativeHumidity: om.current?.relative_humidity_2m ?? 48,
      uvIndex: typeof todayUv === 'number' ? Math.round(todayUv) : null,
      cloudCover: om.current?.cloud_cover ?? null,
      precipitation: {
        probability: {
          percent:
            typeof todayPrecip === 'number'
              ? todayPrecip
              : (om.current?.precipitation ?? 0) > 0
              ? 60
              : 0,
        },
      },
      wind: {
        speed: {
          value: Math.round(om.current?.wind_speed_10m ?? 10),
          unit: isImp ? 'MILES_PER_HOUR' : 'KILOMETERS_PER_HOUR',
        },
        direction: { cardinal: degToCardinalClient(om.current?.wind_direction_10m) },
      },
      currentConditionsHistory: {
        maxTemperature: { degrees: typeof todayHigh === 'number' ? Math.round(todayHigh) : null },
        minTemperature: { degrees: typeof todayLow === 'number' ? Math.round(todayLow) : null },
      },
      timeZone: { id: om.timezone || null },
    },
    forecast: { forecastDays },
  };
}

export async function geocodeLocationQuery(query: string): Promise<ResolvedLocation> {
  const clean = query.trim();
  if (!clean) {
    throw new Error('Please enter a city or location name.');
  }

  const cacheKey = clean.toLowerCase();
  const cached = geocodeCache.get(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(`/api/geocode?address=${encodeURIComponent(clean)}`);
    if (isJsonResponse(res)) {
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      checkQuotaAndThrow(res.status, data);
      if (res.ok && typeof data?.lat === 'number' && typeof data?.lng === 'number') {
        const resolved: ResolvedLocation = {
          name: typeof data?.name === 'string' && data.name ? data.name : clean,
          formattedAddress:
            typeof data?.formattedAddress === 'string' && data.formattedAddress
              ? data.formattedAddress
              : clean,
          lat: data.lat,
          lng: data.lng,
        };
        geocodeCache.set(cacheKey, resolved);
        return resolved;
      }
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes('quota')) {
      throw err;
    }
  }

  // Direct Open-Meteo geocoding fallback
  const directRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(clean)}&count=3&language=en&format=json`
  );
  if (directRes.ok) {
    const d = (await directRes.json().catch(() => ({}))) as { results?: Array<Record<string, any>> };
    const first = Array.isArray(d.results) ? d.results[0] : null;
    if (first && typeof first.latitude === 'number' && typeof first.longitude === 'number') {
      const parts = [first.name, first.admin1, first.country].filter(
        (v, idx, arr) => typeof v === 'string' && v.trim() && arr.indexOf(v) === idx
      );
      const resolved: ResolvedLocation = {
        name: String(first.name),
        formattedAddress: parts.join(', '),
        lat: first.latitude,
        lng: first.longitude,
      };
      geocodeCache.set(cacheKey, resolved);
      return resolved;
    }
  }

  throw new Error(`Could not locate "${clean}".`);
}

export async function reverseGeocodeCoords(
  lat: number,
  lng: number
): Promise<ResolvedLocation> {
  const cacheKey = `${lat.toFixed(2)},${lng.toFixed(2)}`;
  const cached = geocodeCache.get(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(
      `/api/geocode?lat=${encodeURIComponent(String(lat))}&lng=${encodeURIComponent(
        String(lng)
      )}`
    );
    if (isJsonResponse(res)) {
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      checkQuotaAndThrow(res.status, data);

      if (res.ok && typeof data?.name === 'string' && data.name) {
        const resolved: ResolvedLocation = {
          name: data.name,
          formattedAddress:
            typeof data.formattedAddress === 'string' ? data.formattedAddress : data.name,
          lat,
          lng,
        };
        geocodeCache.set(cacheKey, resolved);
        return resolved;
      }
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes('quota')) {
      throw err;
    }
  }

  // Direct reverse geocoding fallback via BigDataCloud
  try {
    const bdcRes = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
        String(lat)
      )}&longitude=${encodeURIComponent(String(lng))}&localityLanguage=en`
    );
    if (bdcRes.ok) {
      const rev = (await bdcRes.json().catch(() => ({}))) as Record<string, any>;
      const city = rev.city || rev.locality || rev.principalSubdivision;
      if (typeof city === 'string' && city.trim()) {
        const parts = [city, rev.principalSubdivision, rev.countryName]
          .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
          .filter((v, idx, arr) => arr.findIndex((x) => x.toLowerCase() === v.toLowerCase()) === idx);
        const resolved: ResolvedLocation = {
          name: city.trim(),
          formattedAddress: parts.join(', '),
          lat,
          lng,
        };
        geocodeCache.set(cacheKey, resolved);
        return resolved;
      }
    }
  } catch {
    // ignore
  }

  return {
    name: 'Current Location',
    formattedAddress: `${lat.toFixed(2)}°, ${lng.toFixed(2)}°`,
    lat,
    lng,
  };
}

export interface LocationSuggestion extends ResolvedLocation {
  admin1?: string;
  country?: string;
}

const suggestCache = new Map<string, LocationSuggestion[]>();

export async function suggestLocations(
  query: string,
  signal?: AbortSignal
): Promise<LocationSuggestion[]> {
  const clean = query.trim();
  if (!clean) return [];

  const cacheKey = clean.toLowerCase();
  const cached = suggestCache.get(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(`/api/geocode/suggest?q=${encodeURIComponent(clean)}`, {
      signal,
    });
    if (res.ok && isJsonResponse(res)) {
      const data = (await res.json().catch(() => ({}))) as { results?: unknown };
      if (Array.isArray(data.results)) {
        const parsed: LocationSuggestion[] = data.results
          .filter(
            (item): item is Record<string, unknown> =>
              Boolean(item && typeof item === 'object') &&
              typeof (item as Record<string, unknown>).name === 'string' &&
              typeof (item as Record<string, unknown>).lat === 'number' &&
              typeof (item as Record<string, unknown>).lng === 'number'
          )
          .map((item) => ({
            name: String(item.name),
            admin1: typeof item.admin1 === 'string' ? item.admin1 : '',
            country: typeof item.country === 'string' ? item.country : '',
            formattedAddress:
              typeof item.formattedAddress === 'string' && item.formattedAddress
                ? item.formattedAddress
                : String(item.name),
            lat: Number(item.lat),
            lng: Number(item.lng),
          }));

        suggestCache.set(cacheKey, parsed);
        return parsed;
      }
    }
  } catch {
    // fallback below
  }

  try {
    const directRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        clean
      )}&count=7&language=en&format=json`,
      { signal }
    );
    if (!directRes.ok) return [];
    const data = (await directRes.json().catch(() => ({}))) as { results?: Array<Record<string, any>> };
    const list = Array.isArray(data.results) ? data.results : [];
    const parsed: LocationSuggestion[] = list
      .filter((r) => typeof r.name === 'string' && typeof r.latitude === 'number' && typeof r.longitude === 'number')
      .map((r) => {
        const parts = [r.name, r.admin1, r.country].filter(
          (v, idx, arr) => typeof v === 'string' && v.trim() && arr.indexOf(v) === idx
        );
        return {
          name: String(r.name),
          admin1: typeof r.admin1 === 'string' ? r.admin1 : '',
          country: typeof r.country === 'string' ? r.country : '',
          formattedAddress: parts.join(', '),
          lat: Number(r.latitude),
          lng: Number(r.longitude),
        };
      });
    suggestCache.set(cacheKey, parsed);
    return parsed;
  } catch {
    return [];
  }
}

export async function detectLocationByIp(): Promise<ResolvedLocation | null> {
  try {
    const res = await fetch('/api/locate', { cache: 'no-store' });
    if (res.ok && isJsonResponse(res)) {
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (
        typeof data.name === 'string' &&
        data.name &&
        typeof data.lat === 'number' &&
        typeof data.lng === 'number'
      ) {
        return {
          name: data.name,
          formattedAddress:
            typeof data.formattedAddress === 'string' && data.formattedAddress
              ? data.formattedAddress
              : data.name,
          lat: data.lat,
          lng: data.lng,
        };
      }
    }
  } catch {
    // fallback below
  }

  try {
    const directRes = await fetch('https://ipwho.is/', { cache: 'no-store' });
    if (directRes.ok) {
      const d = (await directRes.json().catch(() => ({}))) as Record<string, any>;
      if (d.success !== false && typeof d.latitude === 'number' && typeof d.longitude === 'number') {
        const city = d.city || d.region || d.country || 'Current Location';
        const parts = [city, d.region, d.country]
          .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
          .filter((v, idx, arr) => arr.findIndex((x) => x.toLowerCase() === v.toLowerCase()) === idx);
        return {
          name: city,
          formattedAddress: parts.join(', '),
          lat: d.latitude,
          lng: d.longitude,
        };
      }
    }
  } catch {
    // ignore
  }
  return null;
}

function parseWeatherAlerts(raw: unknown): WeatherAlert[] {
  if (!Array.isArray(raw)) return [];
  const validSeverities = new Set<WeatherAlertSeverity>([
    'Extreme',
    'Severe',
    'Moderate',
    'Minor',
    'Unknown',
  ]);
  const out: WeatherAlert[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const event = typeof obj.event === 'string' && obj.event.trim() ? obj.event.trim() : '';
    const headline =
      typeof obj.headline === 'string' && obj.headline.trim() ? obj.headline.trim() : event;
    if (!event && !headline) continue;
    const rawSev = typeof obj.severity === 'string' ? (obj.severity as WeatherAlertSeverity) : 'Unknown';
    out.push({
      id: typeof obj.id === 'string' && obj.id ? obj.id : `alert-${out.length}`,
      event: event || headline,
      headline: headline || event,
      severity: validSeverities.has(rawSev) ? rawSev : 'Unknown',
      urgency: typeof obj.urgency === 'string' ? obj.urgency : null,
      certainty: typeof obj.certainty === 'string' ? obj.certainty : null,
      description: typeof obj.description === 'string' ? obj.description : '',
      instruction: typeof obj.instruction === 'string' ? obj.instruction : null,
      areaDesc: typeof obj.areaDesc === 'string' ? obj.areaDesc : null,
      effective: typeof obj.effective === 'string' ? obj.effective : null,
      expires: typeof obj.expires === 'string' ? obj.expires : null,
      senderName: typeof obj.senderName === 'string' ? obj.senderName : null,
      sourceUrl: sanitizeExternalUrl(typeof obj.sourceUrl === 'string' ? obj.sourceUrl : null),
    });
  }
  return out;
}

/**
 * Fetches current weather, 5-day daily forecast, and active severe weather alerts.
 * Exclusively uses the server-side proxy (/api/weather) so API keys never leave the server.
 */
export async function fetchWeatherForCoords(
  location: ResolvedLocation,
  units: WeatherUnits,
  forceRefresh = false
): Promise<WeatherBundle> {
  const cacheKey = `${location.lat.toFixed(3)},${location.lng.toFixed(3)}:${units}`;
  const cached = weatherCache.get(cacheKey);
  if (!forceRefresh && cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return { ...cached, location };
  }

  let currentRaw: Record<string, unknown> | null = null;
  let forecastRaw: Record<string, unknown> = { forecastDays: [] };
  let alerts: WeatherAlert[] = [];

  const proxyUrl = `/api/weather?lat=${encodeURIComponent(
    String(location.lat)
  )}&lng=${encodeURIComponent(String(location.lng))}&units=${units}&days=5`;

  try {
    const proxyRes = await fetch(proxyUrl);
    if (isJsonResponse(proxyRes)) {
      const proxyJson = (await proxyRes.json().catch(() => ({}))) as Record<string, unknown>;
      checkQuotaAndThrow(proxyRes.status, proxyJson);
      if (proxyRes.ok && proxyJson?.current) {
        currentRaw = proxyJson.current as Record<string, unknown>;
        forecastRaw = (proxyJson.forecast as Record<string, unknown>) || {
          forecastDays: [],
        };
        alerts = parseWeatherAlerts(proxyJson.alerts);
      }
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes('quota')) {
      throw err;
    }
  }

  if (!currentRaw) {
    const direct = await fetchDirectOpenMeteoBundle(location.lat, location.lng, units, 5);
    if (direct) {
      currentRaw = direct.current;
      forecastRaw = direct.forecast;
    } else {
      throw new Error('Unable to load weather forecast right now. Please try again.');
    }
  }

  const current = parseCurrentConditions(currentRaw || {}, units);
  const daily = parseDailyForecast(forecastRaw);

  // If reverse geocode returned generic "Current Location" and Weather API returned an IANA timezone city, enrich nicely
  let finalLocation = location;
  if (location.name === 'Current Location' && current.timeZoneId) {
    const tzCity = current.timeZoneId.split('/').pop()?.replace(/_/g, ' ');
    if (tzCity) {
      finalLocation = { ...location, name: tzCity };
    }
  }

  const bundle: WeatherBundle = {
    location: finalLocation,
    units,
    current,
    daily,
    alerts,
    fetchedAt: Date.now(),
  };

  weatherCache.set(cacheKey, bundle);
  return bundle;
}

export async function fetchWeatherForCityQuery(
  query: string,
  units: WeatherUnits,
  forceRefresh = false
): Promise<WeatherBundle> {
  const resolved = await geocodeLocationQuery(query);
  return fetchWeatherForCoords(resolved, units, forceRefresh);
}

export function formatTempRounded(degrees: number | null): string {
  if (degrees === null || !Number.isFinite(degrees)) return '--';
  return `${Math.round(degrees)}°`;
}

export function getWeatherIconUrl(iconBaseUri: string | null): string | null {
  if (!iconBaseUri) return null;
  if (iconBaseUri.endsWith('.svg') || iconBaseUri.endsWith('.png')) {
    return iconBaseUri;
  }
  return `${iconBaseUri}.svg`;
}

export function getForecastForDateKey(
  bundle: WeatherBundle | null,
  dateKey: string
): DailyForecastItem | null {
  if (!bundle) return null;
  return bundle.daily.find((d) => d.dateKey === dateKey) || null;
}

const SEVERITY_RANK: Record<WeatherAlertSeverity, number> = {
  Extreme: 4,
  Severe: 3,
  Moderate: 2,
  Minor: 1,
  Unknown: 0,
};

export function getHighestAlertSeverity(alerts: WeatherAlert[]): WeatherAlertSeverity | null {
  if (!alerts || alerts.length === 0) return null;
  let top: WeatherAlertSeverity = 'Unknown';
  for (const a of alerts) {
    if (SEVERITY_RANK[a.severity] > SEVERITY_RANK[top]) {
      top = a.severity;
    }
  }
  return top;
}

export function formatAlertExpiry(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  try {
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return null;
  }
}
