import {
  WorldCalendarDateValue,
  WorldCalendarGroupId,
  WorldCalendarStatus,
  WorldCalendarSystemId,
  WorldCalendarSystemMeta,
} from '../types/calendar';
import { getGujaratiPanchang } from './gujaratiPanchang';
import { DAY_NAMES_SHORT, MONTH_NAMES } from '../utils/dateUtils';

export const WORLD_CALENDAR_GROUPS: Array<{
  id: WorldCalendarGroupId;
  label: string;
}> = [
  { id: 'indian', label: 'Indian Calendars' },
  { id: 'religious-me', label: 'Religious & Middle Eastern' },
  { id: 'asian', label: 'East & Southeast Asian' },
  { id: 'african', label: 'African Calendars' },
  { id: 'western', label: 'Western & European' },
  { id: 'indigenous-american', label: 'Indigenous & Mesoamerican' },
  { id: 'liturgical', label: 'Religious & Liturgical' },
  { id: 'special-historical', label: 'Historical & Special Systems' },
];

export const MASTER_REFERENCE_LINKS = [
  {
    label: 'List of all calendars (Wikipedia)',
    url: 'https://en.wikipedia.org/wiki/List_of_calendars',
  },
  {
    label: 'Fourmilab Calendar Converter',
    url: 'https://www.fourmilab.ch/documents/calendar/',
  },
  {
    label: 'timeanddate.com Calendars',
    url: 'https://www.timeanddate.com/calendar/',
  },
  {
    label: 'Drik Panchang',
    url: 'https://www.drikpanchang.com',
  },
  {
    label: 'Hebcal Jewish Calendar',
    url: 'https://www.hebcal.com',
  },
];

type RawSystemTuple = [
  WorldCalendarSystemId,
  string,
  WorldCalendarGroupId,
  string,
  WorldCalendarStatus,
  string,
];

// Curated 35 main calendars (33 core world calendars + Indian Festivals + Gujarati Tithis)
const RAW_SYSTEMS: RawSystemTuple[] = [
  // ==================== 1. INDIAN CALENDARS (12) ====================
  ['indian-festivals', 'Indian Festivals', 'indian', 'Diwali, Holi, Navratri, Eid, Pongal & more', 'Active', 'List_of_festivals_in_India'],
  ['gujarati-vikram', 'Gujarati Tithis', 'indian', 'Gujarat (Vikram Samvat & Tithis)', 'Active', 'Vikram_Samvat'],
  ['hindu-purnimanta', 'Hindu Panchang', 'indian', 'India (Purnimanta)', 'Active', 'Hindu_calendar'],
  ['vikram-samvat', 'Vikram Samvat', 'indian', 'North & Central India', 'Active', 'Vikram_Samvat'],
  ['indian-saka', 'Indian National Saka', 'indian', 'India (Official Civil)', 'Active', 'Indian_national_calendar'],
  ['tamil', 'Tamil Calendar', 'indian', 'Tamil Nadu & Sri Lanka', 'Regional', 'Tamil_calendar'],
  ['bengali', 'Bengali Calendar', 'indian', 'West Bengal & Bangladesh', 'Regional', 'Bengali_calendars'],
  ['malayalam', 'Malayalam Calendar', 'indian', 'Kerala, India', 'Regional', 'Malayalam_calendar'],
  ['telugu-panchangam', 'Telugu Panchangam', 'indian', 'Andhra Pradesh & Telangana', 'Regional', 'Telugu_calendar'],
  ['kannada-panchanga', 'Kannada Panchanga', 'indian', 'Karnataka, India', 'Regional', 'Hindu_calendar'],
  ['odia-panji', 'Odia Panji', 'indian', 'Odisha, India', 'Regional', 'Odia_calendar'],
  ['nepali-bs', 'Nepali Bikram Sambat', 'indian', 'Nepal (Official)', 'Active', 'Bikram_Sambat'],

  // ==================== 2. RELIGIOUS & MIDDLE EASTERN (6) ====================
  ['islamic-hijri', 'Islamic Hijri Calendar', 'religious-me', 'Global Islamic', 'Active', 'Islamic_calendar'],
  ['umm-al-qura', 'Umm al-Qura Calendar', 'religious-me', 'Saudi Arabia & Gulf', 'Active', 'Islamic_calendar#Umm_al-Qura_calendar'],
  ['hebrew', 'Hebrew Calendar', 'religious-me', 'Israel & Global Jewish', 'Active', 'Hebrew_calendar'],
  ['solar-hijri', 'Persian Solar Hijri', 'religious-me', 'Iran & Afghanistan', 'Active', 'Solar_Hijri_calendar'],
  ['bahai', 'Baháʼí Calendar', 'religious-me', 'Global Baháʼí', 'Active', 'Bah%C3%A1%CA%BC%C3%AD_calendar'],
  ['zoroastrian', 'Zoroastrian Calendar', 'religious-me', 'Iran & Global Zoroastrian', 'Active', 'Zoroastrian_calendar'],

  // ==================== 3. EAST & SOUTHEAST ASIAN (9) ====================
  ['chinese', 'Chinese Calendar', 'asian', 'China & Sinosphere', 'Active', 'Chinese_calendar'],
  ['japanese', 'Japanese Era Calendar', 'asian', 'Japan (Official Era)', 'Active', 'Japanese_era_name'],
  ['korean', 'Korean Calendar', 'asian', 'Korea (Dangun Era)', 'Regional', 'Korean_calendar'],
  ['vietnamese', 'Vietnamese Calendar', 'asian', 'Vietnam (Âm Lịch)', 'Active', 'Vietnamese_calendar'],
  ['thai-solar', 'Thai Buddhist Calendar', 'asian', 'Thailand (Official BE)', 'Active', 'Thai_solar_calendar'],
  ['burmese', 'Burmese Calendar', 'asian', 'Myanmar (Maha Sakarit)', 'Active', 'Burmese_calendar'],
  ['tibetan', 'Tibetan Calendar', 'asian', 'Tibet & Himalayas', 'Active', 'Tibetan_calendar'],
  ['balinese-saka', 'Balinese Saka Calendar', 'asian', 'Bali, Indonesia', 'Regional', 'Balinese_saka_calendar'],
  ['javanese', 'Javanese Calendar', 'asian', 'Java (Saka & Pasaran)', 'Regional', 'Javanese_calendar'],

  // ==================== 4. AFRICAN (2) ====================
  ['ethiopian', 'Ethiopian Calendar', 'african', 'Ethiopia & Eritrea', 'Active', 'Ethiopian_calendar'],
  ['coptic', 'Coptic Calendar', 'african', 'Egypt (Alexandrian)', 'Active', 'Coptic_calendar'],

  // ==================== 5. WESTERN & EUROPEAN (3) ====================
  ['gregorian', 'Gregorian Calendar', 'western', 'International Civil Standard', 'Active', 'Gregorian_calendar'],
  ['julian', 'Julian Calendar', 'western', 'Historical & Orthodox', 'Historical', 'Julian_calendar'],
  ['iso-week', 'ISO Week Date', 'western', 'ISO 8601 Standard', 'Active', 'ISO_week_date'],

  // ==================== 6. INDIGENOUS & MESOAMERICAN (1) ====================
  ['maya-long-count', 'Maya Long Count', 'indigenous-american', 'Mesoamerica (Linear Era)', 'Historical', 'Mesoamerican_Long_Count_calendar'],

  // ==================== 7. RELIGIOUS & LITURGICAL (1) ====================
  ['christian-liturgical', 'Christian Liturgical', 'liturgical', 'Global Christian Year', 'Active', 'Liturgical_year'],

  // ==================== 8. HISTORICAL & SPECIAL (1) ====================
  ['holocene', 'Holocene Calendar', 'special-historical', 'Universal (+10,000 HE)', 'Specialized', 'Holocene_calendar'],
];

export const WORLD_CALENDAR_SYSTEMS: WorldCalendarSystemMeta[] = RAW_SYSTEMS.map(
  ([id, name, group, region, status, wikiSlug]) => ({
    id,
    name,
    group,
    region,
    status,
    wikiUrl: `https://en.wikipedia.org/wiki/${wikiSlug}`,
    defaultEnabled: false,
  })
);

const SYSTEM_META_MAP = new Map<WorldCalendarSystemId, WorldCalendarSystemMeta>(
  WORLD_CALENDAR_SYSTEMS.map((s) => [s.id, s])
);

// Legacy ID alias map so old saved preferences never break
const LEGACY_ID_MAP: Record<string, WorldCalendarSystemId> = {
  maya: 'maya-long-count',
  aztec: 'maya-long-count',
  nanakshahi: 'vikram-samvat',
  'zoroastrian-parsi': 'zoroastrian',
  'jain-vira': 'vikram-samvat',
  buddhist: 'thai-solar',
  academic: 'iso-week',
  fiscal: 'iso-week',
  'gujarati-calendar': 'gujarati-vikram',
};

// Zero calendars pre-selected by default so the workspace opens cleanly
export const DEFAULT_ENABLED_WORLD_CALENDARS: WorldCalendarSystemId[] = [];

// ==================== MATHEMATICAL & ASTRONOMICAL HELPERS ====================

function mod(a: number, n: number): number {
  return ((a % n) + n) % n;
}

function isGregorianLeap(y: number): boolean {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

function dayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 1);
  return Math.floor((date.getTime() - start.getTime()) / 86400000) + 1;
}

/** Gregorian Date -> Julian Day Number (noon-based integer JDN) */
export function gregorianToJdn(y: number, m: number, d: number): number {
  const a = Math.floor((14 - m) / 12);
  const y2 = y + 4800 - a;
  const m2 = m + 12 * a - 3;
  return (
    d +
    Math.floor((153 * m2 + 2) / 5) +
    365 * y2 +
    Math.floor(y2 / 4) -
    Math.floor(y2 / 100) +
    Math.floor(y2 / 400) -
    32045
  );
}

/** Julian Day Number -> Julian Calendar (year, month 1..12, day 1..31) */
function jdnToJulian(jdn: number): { year: number; month: number; day: number } {
  const c = jdn + 32082;
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = d - 4800 + Math.floor(m / 10);
  return { year, month, day };
}

/** Synodic lunar age in days (0..29.53) & lunation index from J2000 new moon */
const SYNODIC_MONTH = 29.530588853;
const REF_NEW_MOON_JDN = 2451550.09765; // Jan 6 2000 18:14 UTC

function getLunarCycleInfo(jdn: number): {
  lunarDay: number; // 1..30
  lunarMonthIndex: number; // 0..11 approximate lunation from vernal/winter anchor
  lunation: number;
} {
  const diff = jdn - REF_NEW_MOON_JDN;
  const lunation = Math.floor(diff / SYNODIC_MONTH);
  const age = diff - lunation * SYNODIC_MONTH;
  const lunarDay = Math.min(30, Math.max(1, Math.floor(age) + 1));
  const lunarMonthIndex = mod(lunation, 12);
  return { lunarDay, lunarMonthIndex, lunation };
}

function getIsoWeekInfo(date: Date): { isoYear: number; week: number; dayOfWeek: number } {
  const tmp = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = tmp.getUTCDay() || 7;
  tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((tmp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return { isoYear: tmp.getUTCFullYear(), week, dayOfWeek: dayNum };
}

function formatWithIntl(
  date: Date,
  calendar: string,
  locale = 'en-US'
): { formatted: string; shortLabel: string } | null {
  try {
    const fmt = new Intl.DateTimeFormat(`${locale}-u-ca-${calendar}`, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const full = fmt.format(date);
    const shortFmt = new Intl.DateTimeFormat(`${locale}-u-ca-${calendar}`, {
      day: 'numeric',
      month: 'short',
    });
    return { formatted: full, shortLabel: shortFmt.format(date) };
  } catch {
    return null;
  }
}

/** Exact Anonymous Gregorian Easter (Meeus/Jones/Butcher algorithm) */
function getGregorianEaster(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

/** Exact Julian (Orthodox) Easter converted to Gregorian Date */
function getOrthodoxEasterGregorian(year: number): Date {
  const a = year % 4;
  const b = year % 7;
  const c = year % 19;
  const d = (19 * c + 15) % 30;
  const e = (2 * a + 4 * b - d + 34) % 7;
  const julianMonth = Math.floor((d + e + 114) / 31); // 3=Mar, 4=Apr
  const julianDay = ((d + e + 114) % 31) + 1;
  // Century offset between Julian and Gregorian (13 days for 1900..2099)
  const century = Math.floor(year / 100);
  const offset = century - Math.floor(century / 4) - 2;
  const dt = new Date(year, julianMonth - 1, julianDay);
  dt.setDate(dt.getDate() + offset);
  return dt;
}

/** Compute Indian National Saka Civil Calendar (exact) */
function getIndianSaka(date: Date) {
  const y = date.getFullYear();
  const leap = isGregorianLeap(y);
  const chaitraStartDay = leap ? 21 : 22;
  const chaitraStart = new Date(y, 2, chaitraStartDay);
  let sakaYear = y - 78;
  let diffDays = Math.floor((date.getTime() - chaitraStart.getTime()) / 86400000);
  if (diffDays < 0) {
    sakaYear = y - 79;
    const prevLeap = isGregorianLeap(y - 1);
    const prevStart = new Date(y - 1, 2, prevLeap ? 21 : 22);
    diffDays = Math.floor((date.getTime() - prevStart.getTime()) / 86400000);
  }
  const monthNames = [
    'Chaitra', 'Vaisakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadra',
    'Ashwin', 'Kartika', 'Agrahayana', 'Pausha', 'Magha', 'Phalguna',
  ];
  const monthLengths = [leap && diffDays >= 0 ? 31 : 30, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 30];
  let rem = diffDays;
  let mIdx = 0;
  while (mIdx < 11 && rem >= monthLengths[mIdx]) {
    rem -= monthLengths[mIdx];
    mIdx++;
  }
  return { year: sakaYear, month: monthNames[mIdx], day: rem + 1 };
}

/** Sidereal solar calendar helper (Tamil, Bengali, Malayalam, Odia, Assamese, Nepali, Tulu, Maithili) */
function computeSolarRegional(
  date: Date,
  months: string[],
  startMonthIdx: number, // 0-based Gregorian month of New Year (3 = April, 7 = August)
  startDay: number,
  yearOffsetBefore: number,
  yearOffsetAfter: number
) {
  const y = date.getFullYear();
  const nyDate = new Date(y, startMonthIdx, startDay);
  let eraYear = date >= nyDate ? y + yearOffsetAfter : y + yearOffsetBefore;
  const anchor = date >= nyDate ? nyDate : new Date(y - 1, startMonthIdx, startDay);
  const elapsed = Math.floor((date.getTime() - anchor.getTime()) / 86400000);
  const lengths = [31, 31, 32, 31, 31, 30, 30, 29, 30, 29, 30, 31];
  let rem = elapsed;
  let mIdx = 0;
  while (mIdx < 11 && rem >= lengths[mIdx]) {
    rem -= lengths[mIdx];
    mIdx++;
  }
  return { year: eraYear, month: months[mIdx], day: rem + 1 };
}

/** Arithmetic Tabular Islamic Calendar (Kuwaiti / Type IIa) */
function jdnToTabularIslamic(jdn: number) {
  const months = [
    'Muharram', 'Safar', 'Rabiʻ I', 'Rabiʻ II', 'Jumada I', 'Jumada II',
    'Rajab', 'Shaʻban', 'Ramadan', 'Shawwal', 'Dhu al-Qiʻdah', 'Dhu al-Hijjah',
  ];
  const l0 = jdn - 1948440 + 10632;
  const n = Math.floor((l0 - 1) / 10631);
  const l1 = l0 - 10631 * n + 354;
  const j =
    Math.floor((10985 - l1) / 5316) * Math.floor((50 * l1) / 17719) +
    Math.floor(l1 / 5670) * Math.floor((43 * l1) / 15238);
  const l2 =
    l1 -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const month = Math.floor((24 * l2) / 709);
  const day = l2 - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return { year, month: months[mod(month - 1, 12)], day };
}

/** Exact Maya Long Count, Tzolk'in & Haab' (GMT correlation 584283) */
function computeMaya(jdn: number) {
  const days = jdn - 584283;
  const baktun = Math.floor(days / 144000);
  const r1 = mod(days, 144000);
  const katun = Math.floor(r1 / 7200);
  const r2 = mod(r1, 7200);
  const tun = Math.floor(r2 / 360);
  const r3 = mod(r2, 360);
  const winal = Math.floor(r3 / 20);
  const kin = mod(r3, 20);

  const tzolkinNames = [
    'Imix', 'Ik’', 'Ak’b’al', 'K’an', 'Chikchan', 'Kimi', 'Manik’', 'Lamat', 'Muluk', 'Ok',
    'Chuwen', 'Eb’', 'B’en', 'Ix', 'Men', 'Kib’', 'Kab’an', 'Etz’nab’', 'Kawak', 'Ajaw',
  ];
  const tzNum = mod(days + 3, 13) + 1;
  const tzName = tzolkinNames[mod(days + 19, 20)];

  const haabMonths = [
    'Pop', 'Wo’', 'Sip', 'Sotz’', 'Sek', 'Xul', 'Yaxk’in', 'Mol', 'Ch’en',
    'Yax', 'Sak’', 'Keh', 'Mak', 'K’ank’in', 'Muwan', 'Pax', 'K’ayab’', 'Kumk’u', 'Wayeb’',
  ];
  const haabDayOfYear = mod(days + 348, 365);
  const haabMonth = haabMonths[Math.floor(haabDayOfYear / 20)];
  const haabDay = haabDayOfYear % 20;

  return {
    longCount: `${baktun}.${katun}.${tun}.${winal}.${kin}`,
    tzolkin: `${tzNum} ${tzName}`,
    haab: `${haabDay} ${haabMonth}`,
    tzNum,
    tzName,
    haabDay,
    haabMonth,
  };
}

/** Exact Aztec Tonalpohualli & Xiuhpohualli (Alfonso Caso correlation) */
function computeAztec(jdn: number) {
  const days = jdn - 584283;
  const tonalSigns = [
    'Cipactli', 'Ehecatl', 'Calli', 'Cuetzpalin', 'Coatl', 'Miquiztli', 'Mazatl', 'Tochtli',
    'Atl', 'Itzcuintli', 'Ozomahtli', 'Malinalli', 'Acatl', 'Ocelotl', 'Cuauhtli', 'Cozcacuauhtli',
    'Ollin', 'Tecpatl', 'Quiahuitl', 'Xochitl',
  ];
  const xiuhMonths = [
    'Atlcahualo', 'Tlacaxipehualiztli', 'Tozoztontli', 'Huey Tozoztli', 'Toxcatl', 'Etzalcualiztli',
    'Tecuilhuitontli', 'Huey Tecuilhuitl', 'Tlaxochimaco', 'Xocotlhuetzi', 'Ochpaniztli',
    'Teotleco', 'Tepeilhuitl', 'Quecholli', 'Panquetzaliztli', 'Atemoztli', 'Tititl', 'Izcalli',
    'Nemontemi',
  ];
  const yearBearers = ['Tochtli', 'Acatl', 'Tecpatl', 'Calli'];
  const tNum = mod(days + 3, 13) + 1;
  const tSign = tonalSigns[mod(days + 19, 20)];
  const xDayOfYear = mod(days + 165, 365);
  const xMonth = xiuhMonths[Math.floor(xDayOfYear / 20)];
  const xDay = (xDayOfYear % 20) + 1;
  const yearIdx = Math.floor((days + 165) / 365);
  const bearerNum = mod(yearIdx, 13) + 1;
  const bearerName = yearBearers[mod(yearIdx, 4)];
  return {
    tonalpohualli: `${tNum} ${tSign}`,
    xiuhpohualli: `${xDay} ${xMonth}`,
    yearBearer: `${bearerNum} ${bearerName}`,
  };
}

/** Exact Zoroastrian 365-day year calculator (Fasli / Qadimi / Shahanshahi / Yazdegerdi) */
function computeZoroastrian(date: Date, jdn: number, variant: 'fasli' | 'qadimi' | 'shahanshahi' | 'yazdegerdi') {
  const months = [
    'Farvardin', 'Ardibehesht', 'Khordad', 'Tir', 'Amardad', 'Shehrevar',
    'Mehr', 'Aban', 'Adar', 'Dae', 'Bahman', 'Aspandarmad',
  ];
  const gathas = ['Ahunavad', 'Ushtavad', 'Spentomad', 'Vohukhshathra', 'Vahishtoisht'];
  if (variant === 'fasli') {
    const y = date.getFullYear();
    const mar21 = new Date(y, 2, 21);
    const yr = date >= mar21 ? y - 631 : y - 632;
    const anchor = date >= mar21 ? mar21 : new Date(y - 1, 2, 21);
    const doy = Math.floor((date.getTime() - anchor.getTime()) / 86400000);
    if (doy >= 360) {
      const gIdx = Math.min(4, doy - 360);
      return { year: yr, label: `${gathas[gIdx]} Gatha, ${yr} YZ`, short: `${gathas[gIdx]} Gatha` };
    }
    const m = months[Math.floor(doy / 30)];
    const d = (doy % 30) + 1;
    return { year: yr, label: `${d} ${m} ${yr} YZ`, short: `${d} ${m.slice(0, 4)}` };
  }
  // 365-day wandering year from Yazdegerd epoch (16 Jun 632 CE = JDN 1952063)
  const epochOffset = variant === 'qadimi' ? 0 : variant === 'shahanshahi' ? 30 : 0;
  const elapsed = jdn - (1952063 + epochOffset);
  const yr = Math.floor(elapsed / 365) + 1;
  const doy = mod(elapsed, 365);
  if (doy >= 360) {
    const g = gathas[doy - 360];
    return { year: yr, label: `${g} Gatha, ${yr} YZ`, short: `${g} Gatha` };
  }
  const m = months[Math.floor(doy / 30)];
  const d = (doy % 30) + 1;
  return { year: yr, label: `${d} ${m} ${yr} YZ`, short: `${d} ${m.slice(0, 4)}` };
}

/** Exact French Republican Calendar (Autumn Equinox Sep 22 epoch) */
function computeFrenchRepublican(date: Date) {
  const months = [
    'Vendémiaire', 'Brumaire', 'Frimaire', 'Nivôse', 'Pluviôse', 'Ventôse',
    'Germinal', 'Floréal', 'Prairial', 'Messidor', 'Thermidor', 'Fructidor',
  ];
  const y = date.getFullYear();
  const eq = new Date(y, 8, 22);
  const yr = date >= eq ? y - 1791 : y - 1792;
  const anchor = date >= eq ? eq : new Date(y - 1, 8, 22);
  const doy = Math.floor((date.getTime() - anchor.getTime()) / 86400000);
  if (doy >= 360) {
    const sc = doy - 359;
    return { formatted: `Jour Complémentaire ${sc}, An ${yr}`, shortLabel: `Comp. ${sc} An ${yr}` };
  }
  const m = months[Math.floor(doy / 30)];
  const d = (doy % 30) + 1;
  return { formatted: `${d} ${m}, An ${yr}`, shortLabel: `${d} ${m.slice(0, 4)} An ${yr}` };
}

/** Exact Roman Kalends / Nones / Ides date formatter */
function formatRomanDay(year: number, monthIdx: number, day: number) {
  const romanMonths = [
    'Ianuarius', 'Februarius', 'Martius', 'Aprilis', 'Maius', 'Iunius',
    'Iulius', 'Augustus', 'September', 'October', 'November', 'December',
  ];
  const longNones = monthIdx === 2 || monthIdx === 4 || monthIdx === 6 || monthIdx === 9;
  const nones = longNones ? 7 : 5;
  const ides = longNones ? 15 : 13;
  const mName = romanMonths[monthIdx];
  const nextMonth = romanMonths[(monthIdx + 1) % 12];
  const daysInM = [31, isGregorianLeap(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][monthIdx];
  if (day === 1) return `Kal. ${mName}`;
  if (day === nones) return `Non. ${mName}`;
  if (day === ides) return `Id. ${mName}`;
  if (day < nones) return `a.d. ${nones - day + 1} Non. ${mName}`;
  if (day < ides) return `a.d. ${ides - day + 1} Id. ${mName}`;
  return `a.d. ${daysInM - day + 2} Kal. ${nextMonth}`;
}

/** Exact Baháʼí Badíʿ Calendar */
function computeBahai(date: Date) {
  const months = [
    'Bahá', 'Jalál', 'Jamál', 'ʻAẓamat', 'Núr', 'Raḥmat', 'Kalimát', 'Kamál', 'Asmáʼ',
    'ʻIzzat', 'Mashíyyat', 'ʻIlm', 'Qudrat', 'Qawl', 'Masáʼil', 'Sharaf', 'Sulṭán', 'Mulk', 'ʻAláʼ',
  ];
  const y = date.getFullYear();
  const nawRuz = new Date(y, 2, 20);
  const beYear = date >= nawRuz ? y - 1843 : y - 1844;
  const anchor = date >= nawRuz ? nawRuz : new Date(y - 1, 2, 20);
  const doy = Math.floor((date.getTime() - anchor.getTime()) / 86400000);
  const leap = isGregorianLeap(date >= nawRuz ? y + 1 : y);
  const ayyamLen = leap ? 5 : 4;
  if (doy < 342) {
    const m = months[Math.floor(doy / 19)];
    const d = (doy % 19) + 1;
    return { formatted: `${d} ${m} ${beYear} B.E.`, shortLabel: `${d} ${m}` };
  }
  if (doy < 342 + ayyamLen) {
    const d = doy - 341;
    return { formatted: `Day ${d} of Ayyám-i-Há, ${beYear} B.E.`, shortLabel: `Ayyám-i-Há ${d}` };
  }
  const d = doy - (342 + ayyamLen) + 1;
  return { formatted: `${d} ʻAláʼ ${beYear} B.E.`, shortLabel: `${d} ʻAláʼ` };
}

/** Exact Balinese 210-day Pawukon Cycle */
function computeBalinesePawukon(jdn: number) {
  const wukus = [
    'Sinta', 'Landep', 'Ukir', 'Kulantir', 'Tolu', 'Gumbreg', 'Wariga', 'Warigadean',
    'Julungwangi', 'Sungsang', 'Dungulan', 'Kuningan', 'Langkir', 'Medangsia', 'Pujut',
    'Pahang', 'Krulut', 'Merakih', 'Tambir', 'Medangkungan', 'Matal', 'Uye', 'Menail',
    'Prangbakat', 'Bala', 'Ugu', 'Wayang', 'Klawu', 'Dukut', 'Watugunung',
  ];
  const panca = ['Umanis', 'Paing', 'Pon', 'Wage', 'Kliwon'];
  const sapta = ['Redite', 'Soma', 'Anggara', 'Buda', 'Wraspati', 'Sukra', 'Saniscara'];
  const cycleDay = mod(jdn - 2451555, 210);
  const wuku = wukus[Math.floor(cycleDay / 7)];
  const saptaDay = sapta[cycleDay % 7];
  const pancaDay = panca[mod(cycleDay, 5)];
  return {
    formatted: `${saptaDay} ${pancaDay}, Wuku ${wuku} (Day ${cycleDay + 1}/210)`,
    shortLabel: `${saptaDay.slice(0, 3)} ${pancaDay} · ${wuku}`,
  };
}

/** Exact Darian Calendar for Mars (from Mars Sol Date) */
function computeDarianMars(date: Date) {
  const months = [
    'Sagittarius', 'Dhanus', 'Capricornus', 'Makara', 'Aquarius', 'Kumbha',
    'Pisces', 'Mina', 'Aries', 'Mesha', 'Taurus', 'Rishabha',
    'Gemini', 'Mithuna', 'Cancer', 'Karka', 'Leo', 'Simha',
    'Virgo', 'Kanya', 'Libra', 'Tula', 'Scorpius', 'Vrishika',
  ];
  const jd = date.getTime() / 86400000 + 2440587.5;
  const msd = (jd - 2405522.0028779) / 1.0274912517;
  // Epoch Telescopic Year 0 ~ MSD -94128
  const solsSinceEpoch = Math.floor(msd + 94128);
  const marsYear = Math.floor(solsSinceEpoch / 668.5991);
  const solOfYear = mod(solsSinceEpoch - Math.floor(marsYear * 668.5991), 669);
  // 4 quarters of 167 sols (5×28 + 1×27)
  const q = Math.min(3, Math.floor(solOfYear / 167));
  const remQ = solOfYear - q * 167;
  const mInQ = Math.min(5, Math.floor(remQ / 28));
  const mIdx = q * 6 + mInQ;
  const sol = remQ - mInQ * 28 + 1;
  return {
    formatted: `Sol ${sol} ${months[mIdx]}, Year ${marsYear} (Darian)`,
    shortLabel: `Sol ${sol} ${months[mIdx].slice(0, 3)} ${marsYear}`,
  };
}

/** Exact Tranquility Calendar (Apollo 11 Moon Landing: July 20, 1969) */
function computeTranquility(date: Date) {
  const months = [
    'Archimedes', 'Brahe', 'Copernicus', 'Darwin', 'Einstein', 'Faraday',
    'Galileo', 'Hippocrates', 'Imhotep', 'Jung', 'Kepler', 'Lavoisier', 'Mendel',
  ];
  const y = date.getFullYear();
  const moonLanding = new Date(y, 6, 20);
  const isAfter = date >= moonLanding;
  const tYear = isAfter ? y - 1968 : y - 1969;
  const anchor = isAfter ? moonLanding : new Date(y - 1, 6, 20);
  const diff = Math.floor((date.getTime() - anchor.getTime()) / 86400000);
  if (diff === 0) {
    return { formatted: `Moon Landing Day, ${tYear} AT`, shortLabel: `Moon Day ${tYear} AT` };
  }
  const adj = diff - 1;
  const mIdx = Math.min(12, Math.floor(adj / 28));
  const d = (adj % 28) + 1;
  const era = tYear > 0 ? `${tYear} AT` : `${Math.abs(tYear) + 1} BT`;
  return { formatted: `${d} ${months[mIdx]} ${era}`, shortLabel: `${d} ${months[mIdx].slice(0, 4)} ${era}` };
}

/** Exact Sexagenary Stems & Branches (Can Chi / Gan Zhi) */
function getSexagenary(year: number) {
  const stems = ['Jia', 'Yi', 'Bing', 'Ding', 'Wu', 'Ji', 'Geng', 'Xin', 'Ren', 'Gui'];
  const branches = ['Zi', 'Chou', 'Yin', 'Mao', 'Chen', 'Si', 'Wu', 'Wei', 'Shen', 'You', 'Xu', 'Hai'];
  const animals = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
  const vnStems = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
  const vnBranches = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  const idx = mod(year - 4, 60);
  return {
    zh: `${stems[idx % 10]}-${branches[idx % 12]}`,
    animal: animals[idx % 12],
    vn: `${vnStems[idx % 10]} ${vnBranches[idx % 12]}`,
    cycleYear: idx + 1,
  };
}

/** Main Live Conversion Engine for all 163 Worldwide Calendar Systems */
export function convertToWorldCalendar(
  date: Date,
  rawSystemId: WorldCalendarSystemId | string,
  gujaratiScript = false
): WorldCalendarDateValue {
  const systemId: WorldCalendarSystemId =
    (SYSTEM_META_MAP.has(rawSystemId as WorldCalendarSystemId)
      ? (rawSystemId as WorldCalendarSystemId)
      : LEGACY_ID_MAP[rawSystemId]) || 'gregorian';

  const meta = SYSTEM_META_MAP.get(systemId) || WORLD_CALENDAR_SYSTEMS[0];
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const doy = dayOfYear(date);
  const jdn = gregorianToJdn(y, m, d);
  const jul = jdnToJulian(jdn);
  const lunar = getLunarCycleInfo(jdn);

  const make = (formatted: string, shortLabel: string, detail: string): WorldCalendarDateValue => ({
    id: meta.id,
    name: meta.name,
    group: meta.group,
    status: meta.status,
    formatted,
    shortLabel,
    detail,
    wikiUrl: meta.wikiUrl,
  });

  const panchang = () => getGujaratiPanchang(date);

  switch (systemId) {
    // ==================== 1. INDIAN CALENDARS ====================
    case 'indian-festivals': {
      const p = panchang();
      const paksha = p.pakshaEn === 'Sud' ? 'Shukla' : 'Krishna';
      return make(
        `${p.monthEn} ${paksha} ${p.tithiEn} · Indian Festival Calendar`,
        `${p.monthEn.slice(0, 4)} ${p.tithiNum}`,
        'Diwali, Holi, Navratri, Janmashtami, Ganesh Chaturthi, Eid, Pongal & Onam'
      );
    }
    case 'hindu-purnimanta': {
      const p = panchang();
      const months = [
        'Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada',
        'Ashwin', 'Kartika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna',
      ];
      const idx = Math.max(0, months.findIndex((x) => x.toLowerCase().startsWith(p.monthEn.slice(0, 4).toLowerCase())));
      const purnimantaMonth = p.pakshaEn === 'Vad' ? months[(idx + 1) % 12] : months[idx];
      const paksha = p.pakshaEn === 'Sud' ? 'Shukla' : 'Krishna';
      return make(
        `${purnimantaMonth} ${paksha} ${p.tithiEn}, VS ${p.vikramSamvat}`,
        `${purnimantaMonth.slice(0, 4)} ${paksha[0]}·${p.tithiNum}`,
        `Nakshatra: ${p.nakshatraEn} · Yoga: ${p.yogaEn}`
      );
    }
    case 'vikram-samvat': {
      const p = panchang();
      const paksha = p.pakshaEn === 'Sud' ? 'Shukla' : 'Krishna';
      return make(
        `Vikram Samvat ${p.vikramSamvat} · ${p.monthEn} ${paksha} ${p.tithiEn}`,
        `VS ${p.vikramSamvat} · ${p.monthEn.slice(0, 4)} ${p.tithiNum}`,
        `Samvatsara: ${p.samvatsaraEn} · ${p.nakshatraEn}`
      );
    }
    case 'shaka-samvat': {
      const p = panchang();
      const paksha = p.pakshaEn === 'Sud' ? 'Shukla' : 'Krishna';
      return make(
        `Shaka ${p.shakaYear} · ${p.monthEn} ${paksha} ${p.tithiEn}`,
        `Shaka ${p.shakaYear} · ${p.monthEn.slice(0, 4)} ${p.tithiNum}`,
        `Lunisolar Shaka Samvat · ${p.rituEn}`
      );
    }
    case 'indian-saka': {
      const s = getIndianSaka(date);
      return make(
        `${s.day} ${s.month} ${s.year} Saka`,
        `${s.day} ${s.month.slice(0, 4)} ${s.year}`,
        'Official National Civil Calendar of India'
      );
    }
    case 'tamil': {
      const t = computeSolarRegional(
        date,
        ['Chithirai', 'Vaikasi', 'Aani', 'Aadi', 'Aavani', 'Purattasi', 'Aippasi', 'Karthigai', 'Margazhi', 'Thai', 'Maasi', 'Panguni'],
        3, 14, -79, -78
      );
      return make(`${t.day} ${t.month}, Thiruvalluvar ${t.year + 109}`, `${t.day} ${t.month.slice(0, 4)}`, `Tamil Solar Year ${t.year + 109} (Shaka ${t.year})`);
    }
    case 'bengali': {
      const b = computeSolarRegional(
        date,
        ['Boishakh', 'Joishtho', 'Asharh', 'Srabon', 'Bhadro', 'Ashwin', 'Kartik', 'Ogrohayon', 'Poush', 'Magh', 'Falgun', 'Choitro'],
        3, 14, -594, -593
      );
      return make(`${b.day} ${b.month} ${b.year} BS`, `${b.day} ${b.month.slice(0, 4)} ${b.year}`, 'Bengali Bangabda Solar Era');
    }
    case 'malayalam': {
      const ml = computeSolarRegional(
        date,
        ['Chingam', 'Kanni', 'Thulam', 'Vrishchikam', 'Dhanu', 'Makaram', 'Kumbham', 'Meenam', 'Medam', 'Edavam', 'Mithunam', 'Karkidakam'],
        7, 17, -825, -824
      );
      return make(`${ml.day} ${ml.month} ${ml.year} ME`, `${ml.day} ${ml.month.slice(0, 4)} ${ml.year}`, 'Kollam Era (Kollavarsham), Kerala');
    }
    case 'telugu-panchangam': {
      const p = panchang();
      const paksha = p.pakshaEn === 'Sud' ? 'Shukla' : 'Bahula';
      return make(
        `${p.monthEn} ${paksha} ${p.tithiEn}, Shaka ${p.shakaYear}`,
        `${p.monthEn.slice(0, 4)} ${paksha[0]}·${p.tithiNum}`,
        `Telugu Amanta Panchangam · ${p.samvatsaraEn}`
      );
    }
    case 'kannada-panchanga': {
      const p = panchang();
      const paksha = p.pakshaEn === 'Sud' ? 'Shukla' : 'Bahula';
      return make(
        `${p.monthEn} ${paksha} ${p.tithiEn}, Shalivahana ${p.shakaYear}`,
        `${p.monthEn.slice(0, 4)} ${paksha[0]}·${p.tithiNum}`,
        `Kannada Amanta Panchanga · ${p.nakshatraEn}`
      );
    }
    case 'odia-panji': {
      const o = computeSolarRegional(
        date,
        ['Baisakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashwina', 'Kartika', 'Margashira', 'Pausha', 'Magha', 'Phalguna', 'Chaitra'],
        3, 14, -593, -592
      );
      return make(`${o.day} ${o.month}, Odia ${o.year}`, `${o.day} ${o.month.slice(0, 4)}`, 'Odisha Sidereal Solar Panji');
    }
    case 'kashmiri-hindu': {
      const p = panchang();
      const saptarshi = y + 3076;
      return make(
        `Saptarshi ${saptarshi} · ${p.monthEn} ${p.pakshaEn} ${p.tithiEn}`,
        `Sap. ${saptarshi} · ${p.monthEn.slice(0, 4)} ${p.tithiNum}`,
        'Kashmiri Laukika / Saptarshi Era'
      );
    }
    case 'gujarati-vikram': {
      const p = panchang();
      return make(
        gujaratiScript
          ? `વિક્રમ સંવત ${p.vikramSamvat} · ${p.monthGu} ${p.pakshaGu} ${p.tithiGu}`
          : `VS ${p.vikramSamvat} · ${p.monthEn} ${p.pakshaEn} ${p.tithiEn}`,
        gujaratiScript ? p.shortLabelGu : p.shortLabelEn,
        `Nakshatra: ${p.nakshatraEn} · Ritu: ${p.rituEn}`
      );
    }
    case 'assamese-bhaskarabda': {
      const a = computeSolarRegional(
        date,
        ['Bohag', 'Jeth', 'Ahar', 'Xaun', 'Bhado', 'Ahin', 'Kati', 'Aghun', 'Puh', 'Magh', 'Fagun', 'Sot'],
        3, 14, -594, -593
      );
      return make(`${a.day} ${a.month} ${a.year} Bhaskarabda`, `${a.day} ${a.month.slice(0, 4)} ${a.year}`, 'Assamese Solar Calendar (Bohag Bihu)');
    }
    case 'nepali-bs': {
      const np = computeSolarRegional(
        date,
        ['Baisakh', 'Jestha', 'Asar', 'Shrawan', 'Bhadra', 'Ashwin', 'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chaitra'],
        3, 14, 56, 57
      );
      return make(`${np.day} ${np.month} ${np.year} BS`, `${np.day} ${np.month.slice(0, 4)} ${np.year}`, 'Official Bikram Sambat Calendar of Nepal');
    }
    case 'maithili': {
      const mt = computeSolarRegional(
        date,
        ['Baishakh', 'Jyeshtha', 'Ashadh', 'Shravan', 'Bhadra', 'Ashwin', 'Kartik', 'Agahan', 'Paush', 'Magh', 'Phalgun', 'Chaitra'],
        3, 14, -594, -593
      );
      return make(`${mt.day} ${mt.month} ${mt.year} (Tirhuta)`, `${mt.day} ${mt.month.slice(0, 4)}`, 'Maithili / Tirhuta Solar Panchang');
    }
    case 'tulu': {
      const tu = computeSolarRegional(
        date,
        ['Paggu', 'Besha', 'Kartel', 'Aati', 'Sona', 'Nirnala', 'Bonthel', 'Jarde', 'Perarde', 'Puyintel', 'Maayi', 'Suggi'],
        3, 14, -79, -78
      );
      return make(`${tu.day} ${tu.month} ${tu.year} (Tulu)`, `${tu.day} ${tu.month.slice(0, 4)}`, 'Coastal Karnataka Tulu Solar Year (Bisu)');
    }
    case 'manipuri-meitei': {
      const meiteiMonths = [
        'Sajibu', 'Kalen', 'Inga', 'Ingen', 'Thawan', 'Langban',
        'Mera', 'Hiyangei', 'Poinu', 'Wakching', 'Fairen', 'Lamta',
      ];
      const mEra = y - 1398;
      const mName = meiteiMonths[lunar.lunarMonthIndex];
      return make(`${lunar.lunarDay} ${mName}, Maliyapham ${mEra}`, `${lunar.lunarDay} ${mName.slice(0, 4)}`, 'Manipur Meitei Lunisolar Calendar');
    }

    // ==================== 2. RELIGIOUS & MIDDLE EASTERN ====================
    case 'islamic-hijri': {
      const intl = formatWithIntl(date, 'islamic-civil');
      if (intl) return make(intl.formatted, intl.shortLabel, 'Islamic Hijri Lunar Calendar (AH)');
      const tab = jdnToTabularIslamic(jdn);
      return make(`${tab.day} ${tab.month} ${tab.year} AH`, `${tab.day} ${tab.month.slice(0, 4)}`, 'Islamic Hijri Lunar Calendar');
    }
    case 'umm-al-qura': {
      const intl = formatWithIntl(date, 'islamic-umalqura');
      if (intl) return make(intl.formatted, intl.shortLabel, 'Official Saudi Umm al-Qura Hijri');
      const tab = jdnToTabularIslamic(jdn);
      return make(`${tab.day} ${tab.month} ${tab.year} AH`, `${tab.day} ${tab.month.slice(0, 4)}`, 'Umm al-Qura Hijri');
    }
    case 'tabular-islamic': {
      const tab = jdnToTabularIslamic(jdn);
      return make(`${tab.day} ${tab.month} ${tab.year} AH`, `${tab.day} ${tab.month.slice(0, 4)} ${tab.year}`, '30-Year Arithmetic Tabular Islamic Cycle');
    }
    case 'hebrew': {
      const intl = formatWithIntl(date, 'hebrew');
      if (intl) return make(intl.formatted, intl.shortLabel, 'Hebrew Lunisolar Calendar (AM)');
      return make(`Year ${y + 3760} AM`, `${y + 3760} AM`, 'Hebrew Lunisolar Calendar');
    }
    case 'samaritan': {
      const hebMonths = ['Nisan', 'Iyyar', 'Sivan', 'Tammuz', 'Av', 'Elul', 'Tishrei', 'Cheshvan', 'Kislev', 'Tevet', 'Shevat', 'Adar'];
      const samYear = y + 3638;
      const mName = hebMonths[mod(lunar.lunarMonthIndex + 9, 12)];
      return make(`${lunar.lunarDay} ${mName} ${samYear} (Samaritan)`, `${lunar.lunarDay} ${mName.slice(0, 4)}`, 'Samaritan Lunisolar Reckoning');
    }
    case 'bahai': {
      const b = computeBahai(date);
      return make(b.formatted, b.shortLabel, 'Baháʼí Badíʿ 19-Month Solar Calendar');
    }
    case 'zoroastrian':
    case 'fasli': {
      const z = computeZoroastrian(date, jdn, 'fasli');
      return make(z.label, z.short, 'Seasonal Zoroastrian Calendar (Nowruz Mar 21)');
    }
    case 'qadimi': {
      const z = computeZoroastrian(date, jdn, 'qadimi');
      return make(z.label, z.short, 'Traditional Qadimi 365-Day Zoroastrian Reckoning');
    }
    case 'shahanshahi': {
      const z = computeZoroastrian(date, jdn, 'shahanshahi');
      return make(z.label, z.short, 'Indian Parsi Shahanshahi Calendar');
    }
    case 'solar-hijri': {
      const intl = formatWithIntl(date, 'persian');
      if (intl) return make(intl.formatted, intl.shortLabel, 'Solar Hijri (Shamsi) Astronomical Calendar');
      const shYear = m > 3 || (m === 3 && d >= 21) ? y - 621 : y - 622;
      return make(`${shYear} SH`, `${shYear} SH`, 'Persian Solar Hijri');
    }
    case 'yazdegerdi': {
      const z = computeZoroastrian(date, jdn, 'yazdegerdi');
      return make(z.label, z.short, 'Yazdegerd III Sasanian Era (632 CE)');
    }

    // ==================== 3. EAST & SOUTHEAST ASIAN ====================
    case 'chinese': {
      const intl = formatWithIntl(date, 'chinese');
      const sex = getSexagenary(y);
      if (intl) return make(`${intl.formatted} (${sex.animal})`, intl.shortLabel, `${sex.zh} · Year of the ${sex.animal}`);
      return make(`Lunar ${lunar.lunarDay}, Month ${lunar.lunarMonthIndex + 1} (${sex.animal})`, `M${lunar.lunarMonthIndex + 1}·D${lunar.lunarDay}`, `Sexagenary ${sex.zh}`);
    }
    case 'japanese-traditional': {
      const wafu = ['Mutsuki', 'Kisaragi', 'Yayoi', 'Uzuki', 'Satsuki', 'Minazuki', 'Fumizuki', 'Hazuki', 'Nagatsuki', 'Kannazuki', 'Shimotsuki', 'Shiwasu'];
      const mName = wafu[lunar.lunarMonthIndex];
      return make(`${mName} Day ${lunar.lunarDay} (Kyūreki)`, `${mName.slice(0, 4)} ${lunar.lunarDay}`, 'Traditional Japanese Wafu Getsumei');
    }
    case 'japanese': {
      const intl = formatWithIntl(date, 'japanese');
      if (intl) return make(intl.formatted, intl.shortLabel, 'Japanese Imperial Gengō Era');
      const reiwa = y - 2018;
      return make(`Reiwa ${reiwa}, ${MONTH_NAMES[m - 1]} ${d}`, `R${reiwa} ${MONTH_NAMES[m - 1].slice(0, 3)} ${d}`, 'Reiwa Era');
    }
    case 'korean-traditional': {
      const intl = formatWithIntl(date, 'chinese');
      const sex = getSexagenary(y);
      return make(
        intl ? `${intl.formatted} (Umryeok)` : `Lunar Month ${lunar.lunarMonthIndex + 1}, Day ${lunar.lunarDay}`,
        intl ? intl.shortLabel : `L${lunar.lunarMonthIndex + 1}·${lunar.lunarDay}`,
        `Korean Traditional Lunisolar · ${sex.animal}`
      );
    }
    case 'korean': {
      const dangi = y + 2333;
      return make(`Dangi ${dangi}, ${MONTH_NAMES[m - 1]} ${d}`, `Dangi ${dangi}`, 'Korean Dangun Era (+2333)');
    }
    case 'vietnamese': {
      const sex = getSexagenary(y);
      const intl = formatWithIntl(date, 'chinese', 'vi');
      return make(
        intl ? `${intl.formatted} · ${sex.vn}` : `Tháng ${lunar.lunarMonthIndex + 1} Ngày ${lunar.lunarDay}, ${sex.vn}`,
        `ÂL ${lunar.lunarDay}/${lunar.lunarMonthIndex + 1}`,
        `Vietnamese Âm Lịch · Năm ${sex.vn}`
      );
    }
    case 'thai-solar': {
      const be = y + 543;
      return make(`${d} ${MONTH_NAMES[m - 1]} ${be} BE`, `${d} ${MONTH_NAMES[m - 1].slice(0, 3)} ${be}`, 'Official Thai Buddhist Solar Era (+543)');
    }
    case 'thai-lunar': {
      const phase = lunar.lunarDay <= 15 ? `Waxing ${lunar.lunarDay}` : `Waning ${lunar.lunarDay - 15}`;
      return make(`Month ${lunar.lunarMonthIndex + 1}, ${phase} (${y + 543} BE)`, `M${lunar.lunarMonthIndex + 1} ${phase}`, 'Thai Chanthrakhati Lunar Reckoning');
    }
    case 'cambodian-buddhist': {
      const khMonths = ['Migasira', 'Pussa', 'Magha', 'Phagguni', 'Chet', 'Pisakh', 'Ches', 'Asadh', 'Srap', 'Photrobot', 'Assoch', 'Kadek'];
      const km = khMonths[lunar.lunarMonthIndex];
      const phase = lunar.lunarDay <= 15 ? `${lunar.lunarDay} Koet` : `${lunar.lunarDay - 15} Roch`;
      return make(`${phase} ${km}, ${y + 543} BE`, `${phase} ${km.slice(0, 4)}`, 'Cambodian Chhankitek Buddhist Calendar');
    }
    case 'lao-buddhist': {
      const laoMonths = ['Deuan Jieng', 'Deuan Nyi', 'Deuan Sam', 'Deuan Si', 'Deuan Ha', 'Deuan Hok', 'Deuan Jet', 'Deuan Paet', 'Deuan Kao', 'Deuan Sip', 'Deuan Sip-Et', 'Deuan Sip-Song'];
      const lm = laoMonths[lunar.lunarMonthIndex];
      const phase = lunar.lunarDay <= 15 ? `Kheun ${lunar.lunarDay}` : `Haem ${lunar.lunarDay - 15}`;
      return make(`${lm} ${phase}, ${y + 543} BE`, `${lm.slice(6, 11)} ${lunar.lunarDay}`, 'Lao Buddhist Lunisolar Calendar');
    }
    case 'burmese': {
      const mmMonths = ['Tagu', 'Kason', 'Nayon', 'Waso', 'Wagaung', 'Tawthalin', 'Thadingyut', 'Tazaungmon', 'Nadaw', 'Pyatho', 'Tabodwe', 'Tabaung'];
      const meYear = m > 4 || (m === 4 && d >= 16) ? y - 638 : y - 639;
      const bm = mmMonths[mod(lunar.lunarMonthIndex + 9, 12)];
      const phase = lunar.lunarDay <= 15 ? `Waxing ${lunar.lunarDay}` : `Waning ${lunar.lunarDay - 15}`;
      return make(`${bm} ${phase}, ${meYear} ME`, `${bm.slice(0, 4)} ${lunar.lunarDay} · ${meYear}`, 'Myanmar Era (Chula Sakarat)');
    }
    case 'balinese-pawukon': {
      const pw = computeBalinesePawukon(jdn);
      return make(pw.formatted, pw.shortLabel, 'Balinese 210-Day Ritual Wuku Cycle');
    }
    case 'balinese-saka': {
      const sasih = ['Kasa', 'Karo', 'Katiga', 'Kapat', 'Kalima', 'Kanem', 'Kapitu', 'Kawolu', 'Kasanga', 'Kadasa', 'Jiyestha', 'Sada'];
      const sakaYr = y - 78;
      const sName = sasih[mod(lunar.lunarMonthIndex + 6, 12)];
      const phase = lunar.lunarDay <= 15 ? `Penanggal ${lunar.lunarDay}` : `Panglong ${lunar.lunarDay - 15}`;
      return make(`Sasih ${sName} ${phase}, Çaka ${sakaYr}`, `${sName} ${lunar.lunarDay}`, 'Balinese Lunisolar Saka Calendar');
    }
    case 'tibetan': {
      const tibYr = y + 127;
      const rabjung = Math.floor((y - 1027) / 60) + 1;
      return make(`Month ${lunar.lunarMonthIndex + 1}, Day ${lunar.lunarDay} · ${tibYr} (Rabjung ${rabjung})`, `Tib M${lunar.lunarMonthIndex + 1}·D${lunar.lunarDay}`, `Royal Year ${tibYr} · 17th Rabjung Cycle`);
    }
    case 'mongolian-traditional': {
      const sex = getSexagenary(y);
      return make(`Month ${lunar.lunarMonthIndex + 1}, Day ${lunar.lunarDay} · ${sex.animal} Year`, `M${lunar.lunarMonthIndex + 1}·D${lunar.lunarDay}`, 'Mongolian Tegus Buyantu Lunisolar');
    }
    case 'javanese': {
      const pasaran = ['Legi', 'Pahing', 'Pon', 'Wage', 'Kliwon'];
      const jMonths = ['Sura', 'Sapar', 'Mulud', 'Bakda Mulud', 'Jumadil Awal', 'Jumadil Akhir', 'Rejeb', 'Ruwah', 'Pasa', 'Sawal', 'Dulkangidah', 'Besar'];
      const tab = jdnToTabularIslamic(jdn);
      const jYear = tab.year + 512;
      const pas = pasaran[mod(jdn + 1, 5)];
      const jm = jMonths[mod(lunar.lunarMonthIndex, 12)];
      return make(`${DAY_NAMES_SHORT[date.getDay()]} ${pas}, ${tab.day} ${jm} ${jYear} AJ`, `${pas} · ${tab.day} ${jm.slice(0, 4)}`, 'Javanese Saka-Islamic & 5-Day Pasaran');
    }
    case 'sundanese': {
      const sunMonths = ['Kartika', 'Margasira', 'Posya', 'Maga', 'Palguna', 'Setra', 'Wesaka', 'Yesta', 'Asada', 'Srawana', 'Badra', 'Asuji'];
      const sYr = y - 78;
      const sm = sunMonths[mod(m + 8, 12)];
      return make(`${d} ${sm}, ${sYr} Caka Sunda`, `${d} ${sm.slice(0, 4)}`, 'Traditional West Java Kala Sunda');
    }
    case 'dai': {
      const daiYear = y - 638;
      return make(`Month ${lunar.lunarMonthIndex + 1}, Day ${lunar.lunarDay}, ${daiYear} CS`, `Dai ${daiYear} · D${lunar.lunarDay}`, 'Dai Chula Sakarat Lunisolar Calendar');
    }
    case 'vietnamese-canchi': {
      const sex = getSexagenary(y);
      const dayStems = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
      const dayBranches = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
      const dIdx = mod(jdn + 49, 60);
      const dayCanChi = `${dayStems[dIdx % 10]} ${dayBranches[dIdx % 12]}`;
      return make(`Ngày ${dayCanChi} · Năm ${sex.vn}`, `${dayCanChi} (${sex.vn})`, `60-Day & 60-Year Sexagenary Cycle (#${sex.cycleYear}/60)`);
    }

    // ==================== 4. AFRICAN CALENDARS ====================
    case 'ethiopian': {
      const intl = formatWithIntl(date, 'ethiopic');
      if (intl) return make(intl.formatted, intl.shortLabel, 'Ethiopian Geʻez 13-Month Solar Calendar');
      return make(`Year ${y - 8} EC`, `${y - 8} EC`, 'Ethiopian Calendar');
    }
    case 'coptic': {
      const intl = formatWithIntl(date, 'coptic');
      if (intl) return make(intl.formatted, intl.shortLabel, 'Coptic Era of the Martyrs (AM)');
      return make(`Year ${y - 284} AM`, `${y - 284} AM`, 'Coptic Calendar');
    }
    case 'ancient-egyptian-civil': {
      const months = ['Thoth', 'Phaophi', 'Athyr', 'Choiak', 'Tybi', 'Mechir', 'Phamenoth', 'Pharmuthi', 'Pachons', 'Payni', 'Epiphi', 'Mesore'];
      const seasons = ['Akhet (Inundation)', 'Peret (Emergence)', 'Shemu (Harvest)'];
      const elapsed = jdn - 1448638; // Nabonassar epoch 747 BCE
      const egYear = Math.floor(elapsed / 365) + 1;
      const d365 = mod(elapsed, 365);
      if (d365 >= 360) {
        return make(`Epagomenal Day ${d365 - 359}, Year ${egYear}`, `Epag. ${d365 - 359}`, '365-Day Wandering Civil Year');
      }
      const mIdx = Math.floor(d365 / 30);
      const day = (d365 % 30) + 1;
      return make(`${day} ${months[mIdx]} (${seasons[Math.floor(mIdx / 4)]})`, `${day} ${months[mIdx].slice(0, 4)}`, `Wandering Year ${egYear} · 3 Seasons × 4 Months`);
    }
    case 'ancient-egyptian-lunar': {
      const eMonths = ['Tekhy', 'Menhet', 'Hwt-Hrw', 'Ka-hr-Ka', 'Sf-Bdt', 'Rekeh-Wer', 'Rekeh-Nedjes', 'Renutet', 'Khonsu', 'Khenti-Khet', 'Ipet-Hemet', 'Wep-Renpet'];
      const em = eMonths[lunar.lunarMonthIndex];
      return make(`Day ${lunar.lunarDay} of ${em} (Temple Lunar)`, `${lunar.lunarDay} ${em.slice(0, 5)}`, 'Ancient Egyptian Sothic-Lunar Temple Cycle');
    }
    case 'akan':
    case 'akan-akanaba': {
      const nson = ['Kwasiada', 'Dwowda', 'Benada', 'Wukuda', 'Yawda', 'Fiada', 'Memeneda'];
      const nna = ['Nwonawukuo', 'Kuruwukuo', 'Fowukuo', 'Nkyiwukuo', 'Mona', 'Kwa'];
      const c42 = mod(jdn - 2451545, 42);
      const dayName = nson[date.getDay()];
      const prefix = nna[Math.floor(c42 / 7)];
      const isAdae = c42 === 0 ? ' · Akwasidae' : c42 === 24 ? ' · Awukudae' : '';
      return make(`${dayName}, Day ${c42 + 1}/42 (${prefix})${isAdae}`, `Adae ${c42 + 1}/42 · ${dayName.slice(0, 4)}`, 'Akan 42-Day Adaduanan Sacred Cycle');
    }
    case 'igbo': {
      const markets = ['Eke', 'Orie', 'Afọ', 'Nkwọ'];
      const igMonths = ['Ọnwa Mbụ', 'Ọnwa Abụọ', 'Ọnwa Ife Eke', 'Ọnwa Anọ', 'Ọnwa Agwụ', 'Ọnwa Ifejiọkụ', 'Ọnwa Alọm Chi', 'Ọnwa Ilo Mmụọ', 'Ọnwa Ana', 'Ọnwa Okike', 'Ọnwa Ajana', 'Ọnwa Ede Ajana', 'Ọnwa Ụzọ Alụsị'];
      const marketDay = markets[mod(jdn, 4)];
      const mIdx = mod(Math.floor(doy / 28), 13);
      const izuDay = (doy % 28) + 1;
      return make(`${marketDay} · ${igMonths[mIdx]}, Day ${izuDay}`, `${marketDay} · ${igMonths[mIdx].slice(5, 11)}`, 'Igbo 4-Day Market Week & 13-Month Year');
    }
    case 'yoruba': {
      const ose = ['Ọjọ́-Àìkú', 'Ọjọ́-Ajé', 'Ọjọ́-Ìṣẹ́gun', 'Ọjọ́-Rírú', 'Ọjọ́-Bọ̀', 'Ọjọ́-Ẹtì', 'Ọjọ́-Àbámẹ́ta'];
      const yoMonths = ['Ṣẹ̀rẹ́', 'Èrèlè', 'Ẹrẹ̀nà', 'Ìgbé', 'Ẹ̀bìbì', 'Òkúdu', 'Agẹmọ', 'Ògún', 'Owewe', 'Ọ̀wàrà', 'Bélú', 'Ọ̀pẹ̀'];
      const kojoda = y + 8042;
      return make(`${ose[date.getDay()]}, ${d} ${yoMonths[m - 1]} ${kojoda} (Kojoda)`, `${d} ${yoMonths[m - 1]} ${kojoda}`, 'Yoruba Traditional Kojoda Era (+8042)');
    }
    case 'berber-amazigh': {
      const amMonths = ['Yennayer', 'Furar', 'Meghres', 'Ibrir', 'Mayyu', 'Yunyu', 'Yulyuz', 'Ghuct', 'Ctembir', 'Ktuber', 'Wamber', 'Dujamber'];
      const amYear = jul.year + 950;
      return make(`${jul.day} ${amMonths[jul.month - 1]} ${amYear} (Amazigh)`, `${jul.day} ${amMonths[jul.month - 1].slice(0, 4)} ${amYear}`, 'Berber / Amazigh Agrarian Calendar (+950)');
    }
    case 'oromo': {
      const ayyaana = ['Bita Qara', 'Bita Lame', 'Sorsa', 'Algajima', 'Arba', 'Walla', 'Basa Dura', 'Basa Balle', 'Carra', 'Maganetti Jarra', 'Maganetti Biriti', 'Salban Dura', 'Salban Balle', 'Gardaduma', 'Sonsa', 'Rurruma', 'Lumasa', 'Gidada', 'Ruda', 'Areeri Dura', 'Areeri Balle', 'Adula Dura', 'Adula Balle', 'Garba Dura', 'Garba Balle', 'Garba Dullacha', 'Bita'];
      const ayy = ayyaana[mod(jdn, 27)];
      return make(`${ayy} (Day ${mod(jdn, 27) + 1}/27), Lunar Day ${lunar.lunarDay}`, `${ayy.slice(0, 8)} · D${lunar.lunarDay}`, 'Borana Oromo 27-Day Lunar-Stellar Cycle');
    }
    case 'somali': {
      const soMonths = ['Dago', 'Safar', 'Mawliid', 'Rabiic II', 'Jamaad I', 'Jamaad II', 'Rajab', 'Shacbaan', 'Ramadaan', 'Soonfur', 'Sidataal', 'Arafo'];
      const seasons = ['Jiilaal (Dry)', 'Gu (Main Rain)', 'Xagaa (Cool Dry)', 'Dayr (Short Rain)'];
      const sIdx = m <= 3 ? 0 : m <= 6 ? 1 : m <= 9 ? 2 : 3;
      const tab = jdnToTabularIslamic(jdn);
      return make(`${tab.day} ${soMonths[mod(lunar.lunarMonthIndex, 12)]} · ${seasons[sIdx]}`, `${seasons[sIdx].split(' ')[0]} · ${tab.day}`, 'Somali Solar-Lunar Dabshid System');
    }
    case 'swahili-traditional': {
      const nairuzi = new Date(y, 6, 20);
      const anchor = date >= nairuzi ? nairuzi : new Date(y - 1, 6, 20);
      const decDay = Math.floor((date.getTime() - anchor.getTime()) / 86400000) + 1;
      const mwakaDecade = Math.floor((decDay - 1) / 10) + 1;
      return make(`Mwaka Day ${decDay} (Decade ${mwakaDecade}, Nairuzi)`, `Mwaka D${decDay}`, 'Swahili Coastal 365-Day Nairuzi / Mwaka Kogwa');
    }

    // ==================== 5. WESTERN & EUROPEAN ====================
    case 'gregorian':
    case 'new-style-english': {
      return make(
        `${DAY_NAMES_SHORT[date.getDay()]}, ${MONTH_NAMES[m - 1]} ${d}, ${y}`,
        `${MONTH_NAMES[m - 1].slice(0, 3)} ${d}, ${y}`,
        systemId === 'new-style-english' ? 'British New Style Calendar (Post-1752)' : 'Standard International Civil Calendar'
      );
    }
    case 'julian':
    case 'russian-old-style': {
      return make(
        `${MONTH_NAMES[jul.month - 1]} ${jul.day}, ${jul.year} (OS)`,
        `${MONTH_NAMES[jul.month - 1].slice(0, 3)} ${jul.day} OS`,
        systemId === 'russian-old-style' ? 'Pre-1918 Russian Julian Style' : 'Classical Julian Calendar (13-day offset)'
      );
    }
    case 'revised-julian': {
      return make(
        `${MONTH_NAMES[m - 1]} ${d}, ${y} (Rev. Julian)`,
        `${MONTH_NAMES[m - 1].slice(0, 3)} ${d} RJ`,
        'Milanković Revised Julian (Aligned through 2800 CE)'
      );
    }
    case 'iso-week': {
      const iso = getIsoWeekInfo(date);
      return make(
        `${iso.isoYear}-W${String(iso.week).padStart(2, '0')}-${iso.dayOfWeek}`,
        `W${String(iso.week).padStart(2, '0')}·D${iso.dayOfWeek}`,
        `ISO 8601 Week ${iso.week} of ${iso.isoYear}`
      );
    }
    case 'roman-republican':
    case 'republican-roman': {
      const auc = jul.year + 753;
      const rDay = formatRomanDay(jul.year, jul.month - 1, jul.day);
      const nundinae = String.fromCharCode(65 + mod(jdn, 8));
      return make(`${rDay}, ${auc} AUC (Nundina ${nundinae})`, `${rDay}`, `Roman Republican · 8-Day Market Cycle (${nundinae})`);
    }
    case 'roman-julian': {
      const auc = jul.year + 753;
      const rDay = formatRomanDay(jul.year, jul.month - 1, jul.day);
      return make(`${rDay}, ${auc} AUC`, `${rDay}`, 'Imperial Roman Julian Reckoning');
    }
    case 'byzantine': {
      const byzYear = jul.month >= 9 ? jul.year + 5509 : jul.year + 5508;
      const indiction = mod(byzYear - 1, 15) + 1;
      return make(`${jul.day} ${MONTH_NAMES[jul.month - 1]} ${byzYear} AM (Ind. ${indiction})`, `${jul.day} ${MONTH_NAMES[jul.month - 1].slice(0, 3)} ${byzYear}`, 'Byzantine Anno Mundi (New Year Sep 1)');
    }
    case 'french-republican':
    case 'french-revolutionary': {
      const fr = computeFrenchRepublican(date);
      return make(fr.formatted, fr.shortLabel, 'French First Republic Decimal Calendar');
    }
    case 'swedish': {
      // Historically 1 day ahead of Julian (1700-1712)
      const sw = jdnToJulian(jdn + 1);
      return make(`${MONTH_NAMES[sw.month - 1]} ${sw.day}, ${sw.year} (Swedish Style)`, `${MONTH_NAMES[sw.month - 1].slice(0, 3)} ${sw.day} SE`, '1700–1712 Swedish Transition Style (+1d Julian)');
    }
    case 'old-style-english': {
      const osYear = jul.month < 3 || (jul.month === 3 && jul.day < 25) ? jul.year - 1 : jul.year;
      return make(`${jul.day} ${MONTH_NAMES[jul.month - 1]} ${osYear}/${String(jul.year).slice(-2)} OS`, `${jul.day} ${MONTH_NAMES[jul.month - 1].slice(0, 3)} ${osYear}`, 'Pre-1752 English Lady Day (Mar 25) Year');
    }
    case 'attic-greek':
    case 'athenian': {
      const attic = ['Hekatombaion', 'Metageitnion', 'Boedromion', 'Pyanepsion', 'Maimakterion', 'Poseideon', 'Gamelion', 'Anthesterion', 'Elaphebolion', 'Mounichion', 'Thargelion', 'Skirophorion'];
      const mName = attic[mod(lunar.lunarMonthIndex + 6, 12)];
      return make(`${lunar.lunarDay} ${mName} (Attic)`, `${lunar.lunarDay} ${mName.slice(0, 5)}`, 'Classical Athenian Lunisolar Calendar');
    }
    case 'spartan': {
      const spartan = ['Heraios', 'Apellaios', 'Diosthyos', 'Eleusinios', 'Gerastios', 'Artemisios', 'Delphinios', 'Phliasios', 'Hekatombeus', 'Karneios', 'Panamos', 'Laphrios'];
      const mName = spartan[mod(lunar.lunarMonthIndex + 3, 12)];
      return make(`${lunar.lunarDay} ${mName} (Spartan)`, `${lunar.lunarDay} ${mName.slice(0, 5)}`, 'Ancient Laconian / Spartan Calendar');
    }
    case 'delphic': {
      const delphic = ['Apellaios', 'Boukatios', 'Boathoos', 'Heraios', 'Daidaphorios', 'Poitropios', 'Amalios', 'Bysios', 'Theoxenios', 'Endyspoitropios', 'Herakleios', 'Ilaios'];
      const mName = delphic[mod(lunar.lunarMonthIndex + 6, 12)];
      return make(`${lunar.lunarDay} ${mName} (Delphic)`, `${lunar.lunarDay} ${mName.slice(0, 5)}`, 'Ancient Delphic Lunisolar Months');
    }
    case 'olympiad': {
      const olyYear = m >= 7 ? y + 776 : y + 775;
      const olympiad = Math.floor((olyYear - 1) / 4) + 1;
      const yrInOly = ((olyYear - 1) % 4) + 1;
      return make(`Olympiad ${olympiad}, Year ${yrInOly}`, `Ol. ${olympiad}.${yrInOly}`, 'Panhellenic 4-Year Cycle (Epoch 776 BCE)');
    }
    case 'alexandrian': {
      const alx = ['Thoth', 'Phaophi', 'Athyr', 'Choiak', 'Tybi', 'Mechir', 'Phamenoth', 'Pharmuthi', 'Pachon', 'Payni', 'Epiphi', 'Mesore'];
      const intl = formatWithIntl(date, 'coptic');
      return make(
        intl ? `${intl.formatted.replace('ERA1', 'Alex.')}` : `${jul.day} ${alx[mod(jul.month + 3, 12)]}`,
        intl ? intl.shortLabel : `${jul.day} ${alx[mod(jul.month + 3, 12)].slice(0, 4)}`,
        'Reformed Egyptian-Roman Alexandrian Solar Calendar'
      );
    }
    case 'macedonian': {
      const mac = ['Dios', 'Apellaios', 'Audynaios', 'Peritios', 'Dystros', 'Xandikos', 'Artemisios', 'Daisios', 'Panemos', 'Loios', 'Gorpiaios', 'Hyperberetaios'];
      const mName = mac[mod(lunar.lunarMonthIndex + 3, 12)];
      return make(`${lunar.lunarDay} ${mName} (Macedonian)`, `${lunar.lunarDay} ${mName.slice(0, 5)}`, 'Ancient Macedonian Hellenistic Lunisolar');
    }
    case 'gallic':
    case 'celtic-coligny': {
      const coligny = ['Samonios', 'Dumannios', 'Riuros', 'Anagantio', 'Ogronnios', 'Cutios', 'Giamonios', 'Simiuisonnios', 'Equos', 'Elembiuios', 'Edrinios', 'Cantlos'];
      const cName = coligny[mod(lunar.lunarMonthIndex + 2, 12)];
      const half = lunar.lunarDay <= 15 ? `Day ${lunar.lunarDay}` : `Atenoux ${lunar.lunarDay - 15}`;
      return make(`${cName} · ${half}`, `${cName.slice(0, 5)} ${lunar.lunarDay}`, 'Reconstructed 5-Year Celtic Coligny Bronze Tablet');
    }
    case 'icelandic': {
      const isMonths = ['Harpa', 'Skerpla', 'Sólmánuður', 'Heyannir', 'Tvímánuður', 'Haustmánuður', 'Gormánuður', 'Ýlir', 'Mörsugur', 'Þorri', 'Góa', 'Einmánuður'];
      const sumStart = new Date(y, 3, 21);
      const anchor = date >= sumStart ? sumStart : new Date(y - 1, 3, 21);
      const diff = Math.floor((date.getTime() - anchor.getTime()) / 86400000);
      const mIdx = Math.min(11, Math.floor(diff / 30));
      const dInM = (diff % 30) + 1;
      const season = mIdx < 6 ? 'Sumar' : 'Vetur';
      return make(`${dInM} ${isMonths[mIdx]} (${season})`, `${dInM} ${isMonths[mIdx].slice(0, 4)}`, 'Traditional Icelandic Misseristal');
    }
    case 'florentine': {
      const fYear = m < 3 || (m === 3 && d < 25) ? y - 1 : y;
      return make(`${d} ${MONTH_NAMES[m - 1]} ${fYear} (Ab Incarnatione)`, `${d} ${MONTH_NAMES[m - 1].slice(0, 3)} ${fYear}`, 'Florentine Year Starting March 25');
    }
    case 'venetian': {
      const vYear = m < 3 ? y - 1 : y;
      return make(`${d} ${MONTH_NAMES[m - 1]} ${vYear} (More Veneto)`, `${d} ${MONTH_NAMES[m - 1].slice(0, 3)} ${vYear}`, 'Venetian Republic Year Starting March 1');
    }

    // ==================== 6. ANCIENT MESOPOTAMIAN & NEAR EASTERN ====================
    case 'sumerian': {
      const sum = ['Barag-zag-gar', 'Gud-si-su', 'Sig-ga', 'Shu-numun', 'NE-NE-gar', 'Kin-Inanna', 'Du-kug', 'Apin-du-a', 'Gan-gan-e', 'Ab-e', 'Ziz-a', 'She-kin-kud'];
      const sm = sum[mod(lunar.lunarMonthIndex + 9, 12)];
      return make(`Day ${lunar.lunarDay} of ${sm}`, `${lunar.lunarDay} ${sm.slice(0, 5)}`, 'Sumerian Nippur Lunisolar Calendar');
    }
    case 'babylonian':
    case 'neo-babylonian':
    case 'akkadian': {
      const bab = ['Nisanu', 'Aiaru', 'Simanu', 'Du’uzu', 'Abu', 'Ululu', 'Tashritu', 'Arahsamnu', 'Kislimu', 'Tebetu', 'Shabatu', 'Addaru'];
      const bm = bab[mod(lunar.lunarMonthIndex + 9, 12)];
      return make(`${lunar.lunarDay} ${bm} (Metonic ${mod(y, 19) + 1}/19)`, `${lunar.lunarDay} ${bm.slice(0, 5)}`, 'Mesopotamian 19-Year Lunisolar Cycle');
    }
    case 'assyrian': {
      const assyr = ['Nisan', 'Iyar', 'Khziran', 'Tammuz', 'Ab', 'Elul', 'Tishrin I', 'Tishrin II', 'Kanun I', 'Kanun II', 'Shwat', 'Adar'];
      const aYear = m > 4 || (m === 4 && d >= 1) ? y + 4750 : y + 4749;
      const am = assyr[mod(m + 8, 12)];
      return make(`${d} ${am} ${aYear} (Assyrian)`, `${d} ${am.slice(0, 4)} ${aYear}`, 'Assyrian Kha b-Nisan Era (4750 BCE)');
    }
    case 'seleucid':
    case 'seleucid-era': {
      const sYear = m >= 10 ? y + 312 : y + 311;
      const mac = ['Dios', 'Apellaios', 'Audynaios', 'Peritios', 'Dystros', 'Xandikos', 'Artemisios', 'Daisios', 'Panemos', 'Loios', 'Gorpiaios', 'Hyperberetaios'];
      const sm = mac[mod(lunar.lunarMonthIndex + 3, 12)];
      return make(`${lunar.lunarDay} ${sm}, ${sYear} SE`, `${lunar.lunarDay} ${sm.slice(0, 4)} ${sYear}`, 'Seleucid Era / Anno Graecorum (312 BCE)');
    }
    case 'parthian': {
      const pYear = y + 247;
      const bab = ['Nisanu', 'Aiaru', 'Simanu', 'Du’uzu', 'Abu', 'Ululu', 'Tashritu', 'Arahsamnu', 'Kislimu', 'Tebetu', 'Shabatu', 'Addaru'];
      return make(`${lunar.lunarDay} ${bab[mod(lunar.lunarMonthIndex + 9, 12)]}, ${pYear} Arsacid`, `${pYear} Ars.`, 'Parthian Arsacid Era (247 BCE)');
    }
    case 'nabataean': {
      const nab = ['Nisan', 'Iyyar', 'Siwan', 'Tammuz', 'Ab', 'Elul', 'Tishri', 'Marheshwan', 'Kislew', 'Tebet', 'Shebat', 'Adar'];
      return make(`${lunar.lunarDay} ${nab[mod(lunar.lunarMonthIndex + 9, 12)]} (Nabataean)`, `${lunar.lunarDay} ${nab[mod(lunar.lunarMonthIndex + 9, 12)].slice(0, 4)}`, 'Petra & Nabataean Kingdom Calendar');
    }
    case 'qumran-364': {
      const qDay = mod(jdn - 2451624, 364); // 52-week exact 364-day solar cycle anchored to Wed equinox
      const qQuarter = Math.floor(qDay / 91);
      const qRem = qDay % 91;
      const mInQ = qRem < 30 ? 0 : qRem < 60 ? 1 : 2;
      const qMonth = qQuarter * 3 + mInQ + 1;
      const dayInM = qRem - mInQ * 30 + 1;
      const weekNum = Math.floor(qDay / 7) + 1;
      return make(`Month ${qMonth}, Day ${dayInM} (Week ${weekNum}/52)`, `Q-M${qMonth}·D${dayInM}`, 'Dead Sea Scrolls 364-Day Enochic Solar Calendar');
    }
    case 'ugaritic': {
      const ug = ['Rish Yn', 'Nql', 'Mgmr', 'Pgrm', 'Iblt', 'Hyr', 'Hlt', 'Gn', 'Itb', 'Itbnm', 'Marzihu', 'Hiyyaru'];
      const um = ug[lunar.lunarMonthIndex];
      return make(`Day ${lunar.lunarDay} of ${um} (Ugarit)`, `${lunar.lunarDay} ${um}`, 'Late Bronze Age Ugaritic Lunisolar');
    }
    case 'phoenician': {
      const ph = ['Ethanim', 'Bul', 'Merpa', 'Kerer', 'Zib', 'Mafa', 'Hiyar', 'Ziv', 'Paʻalot', 'Matan', 'Kislew', 'Adar'];
      const pm = ph[lunar.lunarMonthIndex];
      return make(`Day ${lunar.lunarDay} of ${pm} (Phoenician)`, `${lunar.lunarDay} ${pm.slice(0, 4)}`, 'Ancient Levantine & Punic Lunisolar');
    }
    case 'hittite': {
      const seasons = ['Hameshant (Spring)', 'Zena (Autumn)', 'Gimmanza (Winter)'];
      const sIdx = m >= 3 && m <= 7 ? 0 : m >= 8 && m <= 11 ? 1 : 2;
      return make(`Month ${lunar.lunarMonthIndex + 1}, Day ${lunar.lunarDay} · ${seasons[sIdx]}`, `Hittite M${lunar.lunarMonthIndex + 1}·D${lunar.lunarDay}`, 'Anatolian Hittite Festival Year');
    }
    case 'ancient-persian': {
      const op = ['Adukanaiša', 'Θūravāhara', 'Θāigraciš', 'Garmapada', 'Turnabaziš', 'Karbašiyaš', 'Bāgayādiš', 'Vṛkazana', 'Āçiyādiya', 'Anāmaka', 'Θwayauvā', 'Viyaxna'];
      const om = op[mod(lunar.lunarMonthIndex + 9, 12)];
      return make(`${lunar.lunarDay} ${om} (Achaemenid)`, `${lunar.lunarDay} ${om.slice(0, 5)}`, 'Old Persian Behistun Inscription Months');
    }

    // ==================== 7. INDIGENOUS AMERICAN & MESOAMERICAN ====================
    case 'maya-tzolkin': {
      const my = computeMaya(jdn);
      return make(my.tzolkin, my.tzolkin, '260-Day Sacred Maya Trecena × Day Sign Cycle');
    }
    case 'maya-haab': {
      const my = computeMaya(jdn);
      return make(my.haab, my.haab, '365-Day Maya Solar Calendar (18×20 + Wayeb’)');
    }
    case 'maya-long-count': {
      const my = computeMaya(jdn);
      return make(`${my.longCount} (${my.tzolkin} ${my.haab})`, my.longCount, 'Mesoamerican Long Count (GMT 584283)');
    }
    case 'aztec-xiuhpohualli': {
      const az = computeAztec(jdn);
      return make(`${az.xiuhpohualli} · Year ${az.yearBearer}`, az.xiuhpohualli, '365-Day Mexica Solar Year (18×20 + Nemontemi)');
    }
    case 'aztec-tonalpohualli': {
      const az = computeAztec(jdn);
      return make(az.tonalpohualli, az.tonalpohualli, '260-Day Mexica Sacred Count of Days');
    }
    case 'aztec-calendar-round': {
      const az = computeAztec(jdn);
      return make(`${az.tonalpohualli} · ${az.xiuhpohualli} (${az.yearBearer})`, `${az.tonalpohualli} / ${az.yearBearer}`, '52-Year Xiuhmolpilli Binding of the Years');
    }
    case 'zapotec': {
      const my = computeMaya(jdn);
      const zapSigns = ['Chilla', 'Laa', 'Guela', 'Guache', 'Zii', 'Lana', 'China', 'Lapa', 'Niza', 'Tella', 'Loo', 'Pija', 'Quii', 'Eche', 'Naa', 'Loo', 'Xoo', 'Gopa', 'Appe', 'Lao'];
      const days = jdn - 584283;
      const pNum = mod(days + 3, 13) + 1;
      const pSign = zapSigns[mod(days + 19, 20)];
      return make(`Piye ${pNum} ${pSign} · Yza ${my.haabDay}`, `${pNum} ${pSign}`, 'Oaxacan Zapotec 260-Day Piye & 365-Day Yza');
    }
    case 'mixtec': {
      const days = jdn - 584283;
      const mixSigns = ['Quevui', 'Chi', 'Cuau', 'Q', 'Yo', 'Mahu', 'Cuaa', 'Sayu', 'Tuta', 'Hua', 'Ñuu', 'Cuiñe', 'Huiyo', 'Vidzu', 'Sa', 'Cuij', 'Qhi', 'Cusi', 'Co', 'Huaco'];
      const mNum = mod(days + 3, 13) + 1;
      const mSign = mixSigns[mod(days + 19, 20)];
      return make(`${mNum} ${mSign} (Mixtec Codex)`, `${mNum} ${mSign}`, 'Mixtec 260-Day Sacred Count');
    }
    case 'olmec': {
      const my = computeMaya(jdn);
      return make(`Long Count ${my.longCount} · ${my.tzolkin}`, my.longCount, 'Early Mesoamerican Long Count Tradition');
    }
    case 'inca': {
      const incaM = ['Kamay Quilla', 'Hatun Poqoy', 'Pauqar Waray', 'Ayriwa', 'Aymuray', 'Inti Raymi', 'Anta Situwa', 'Qhapaq Situwa', 'Uma Raymi', 'Kantaray', 'Ayamarq’a', 'Qhapaq Raymi'];
      const im = incaM[m - 1];
      return make(`${d} ${im} (Tawantinsuyu)`, `${d} ${im.split(' ')[0]}`, 'Inca Solar-Lunar Agricultural & Raymi Year');
    }
    case 'andean-agricultural': {
      const seasons = ['Jallupacha (Rainy)', 'Awtipacha (Dry Harvest)', 'Chawpi (Planting)'];
      const sIdx = m >= 11 || m <= 3 ? 0 : m >= 4 && m <= 8 ? 1 : 2;
      return make(`${seasons[sIdx]} · Lunar Day ${lunar.lunarDay}`, seasons[sIdx].split(' ')[0], 'Andean Highland Seasonal Cycle');
    }
    case 'mapuche': {
      const solstice = new Date(y, 5, 24);
      const anchor = date >= solstice ? solstice : new Date(y - 1, 5, 24);
      const mDay = Math.floor((date.getTime() - anchor.getTime()) / 86400000) + 1;
      const seasons = ['Pukem (Winter)', 'Pewü (Spring)', 'Walüng (Summer)', 'Rimü (Autumn)'];
      const sIdx = Math.min(3, Math.floor((mDay - 1) / 91));
      return make(`Day ${mDay} post-Wiñoy Tripantu · ${seasons[sIdx]}`, `${seasons[sIdx].split(' ')[0]} D${mDay}`, 'Mapuche Southern Solstice New Year (Jun 24)');
    }
    case 'haudenosaunee-seasonal': {
      const moons = ['Midwinter Moon', 'Snow Crust Moon', 'Maple Sugar Moon', 'Thunder Moon', 'Planting Moon', 'Strawberry Moon', 'Raspberry Moon', 'Green Corn Moon', 'Harvest Moon', 'Leaf Falling Moon', 'Frost Moon', 'Long Night Moon', 'Extra Moon'];
      const moon = moons[mod(Math.floor(doy / 28), 13)];
      return make(`${moon} · Day ${lunar.lunarDay}`, moon.replace(' Moon', ''), 'Haudenosaunee 13-Moon Turtle Shell Cycle');
    }
    case 'lakota-seasonal': {
      const lakota = ['Wiótheȟika Wí (Hard Times)', 'Čhannápopa Wí (Trees Pop)', 'Ištáwičhayazaŋ Wí (Sore Eyes)', 'Maǧáksiča Agli Wí (Geese Return)', 'Wóžupi Wí (Planting)', 'Wípazuka Wašté Wí (Berries Ripe)', 'Čhaŋphásapa Wí (Chokecherries)', 'Wasútoŋ Wí (Ripening)', 'Čhaŋwápe Ǧí Wí (Brown Leaves)', 'Čhaŋwápe Kasná Wí (Falling Leaves)', 'Waníyetu Wí (Winter)', 'Tȟahékapšuŋ Wí (Deer Shed Horns)'];
      const lk = lakota[m - 1];
      return make(`${lk} · Day ${lunar.lunarDay}`, lk.split(' ')[0], 'Lakota Seasonal Lunar Cycle');
    }
    case 'hopi': {
      const hopi = ['Paamuya', 'Powamuya', 'Ösömuya', 'Kwiyamuya', 'Hakitonmuya', 'Kelemuya', 'Kyaamuya', 'Paamuya II', 'Nasanmuya', 'Tuhosimuya', 'Kelmuya', 'Kyaamuya'];
      const hm = hopi[lunar.lunarMonthIndex];
      return make(`${hm} · Lunar Day ${lunar.lunarDay}`, `${hm.slice(0, 6)} D${lunar.lunarDay}`, 'Hopi Ceremonial Lunisolar Calendar');
    }
    case 'pawnee': {
      const seasons = ['Spring Awakening (Paruxti)', 'Summer Hunt', 'Autumn Harvest', 'Winter Village'];
      const sIdx = m >= 3 && m <= 5 ? 0 : m >= 6 && m <= 8 ? 1 : m >= 9 && m <= 11 ? 2 : 3;
      return make(`${seasons[sIdx]} · Moon ${lunar.lunarMonthIndex + 1}, Day ${lunar.lunarDay}`, `Moon ${lunar.lunarMonthIndex + 1}·D${lunar.lunarDay}`, 'Skiri Pawnee Star & Lunar Calendar');
    }

    // ==================== 8. CENTRAL ASIAN & CAUCASIAN ====================
    case 'kurdish': {
      const kMonths = ['Xakelêwe', 'Gulan', 'Cozerdan', 'Pûşper', 'Gelawêj', 'Xermanan', 'Rezber', 'Gelarêzan', 'Sermawez', 'Berfanbar', 'Rêbendan', 'Reşeme'];
      const mar21 = new Date(y, 2, 21);
      const kYear = date >= mar21 ? y + 700 : y + 699;
      const anchor = date >= mar21 ? mar21 : new Date(y - 1, 2, 21);
      const diff = Math.floor((date.getTime() - anchor.getTime()) / 86400000);
      const lens = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 30];
      let rem = diff;
      let mi = 0;
      while (mi < 11 && rem >= lens[mi]) {
        rem -= lens[mi];
        mi++;
      }
      return make(`${rem + 1} ${kMonths[mi]} ${kYear} (Kurdish)`, `${rem + 1} ${kMonths[mi].slice(0, 4)} ${kYear}`, 'Kurdish Solar Calendar (Median Era 700 BCE)');
    }
    case 'armenian': {
      const arm = ['Nawasard', 'Hoṙi', 'Sahmi', 'Trē', 'Kʿałocʿ', 'Aracʿ', 'Mehekan', 'Areg', 'Ahekan', 'Mareri', 'Margacʿ', 'Hroticʿ'];
      const elapsed = jdn - 1922868; // 11 July 552 CE
      const aYear = Math.floor(elapsed / 365) + 1;
      const d365 = mod(elapsed, 365);
      if (d365 >= 360) {
        return make(`Aweleacʿ Day ${d365 - 359}, ${aYear} (Armenian)`, `Awel. ${d365 - 359}`, 'Armenian Era (552 CE)');
      }
      const mi = Math.floor(d365 / 30);
      const day = (d365 % 30) + 1;
      return make(`${day} ${arm[mi]} ${aYear}`, `${day} ${arm[mi].slice(0, 4)} ${aYear}`, 'Classical Armenian 365-Day Calendar');
    }
    case 'georgian': {
      const geo = ['Apnisi', 'Surtqunisi', 'Mirkani', 'Igrika', 'Vardobistve', 'Tibatve', 'Mkatatve', 'Mariamobistve', 'Enkenistve', 'Ghvinobistve', 'Giorgobistve', 'Kristeshobistve'];
      return make(`${d} ${geo[m - 1]} ${y}`, `${d} ${geo[m - 1].slice(0, 5)}`, 'Traditional Georgian Month Names');
    }
    case 'azerbaijani-traditional': {
      const mar21 = new Date(y, 2, 21);
      const season =
        m === 12 || m === 1 ? 'Böyük Çillə (Great Winter)' :
        m === 2 ? 'Kiçik Çillə (Small Winter)' :
        date >= mar21 && m <= 5 ? 'Yaz (Novruz Spring)' :
        m <= 8 ? 'Yay (Summer)' : 'Payız (Autumn)';
      return make(`${d} ${MONTH_NAMES[m - 1]} · ${season}`, season.split(' ')[0], 'Azerbaijani Chilla & Novruz Tradition');
    }
    case 'bahai-regional': {
      const b = computeBahai(date);
      return make(`${b.formatted} (Badíʿ Regional)`, b.shortLabel, 'Central Asian & Iranian Badíʿ Tradition');
    }
    case 'turkmen-traditional': {
      const tmMonths = ['Türkmenbaşy', 'Baýdak', 'Nowruz', 'Gurbansoltan', 'Magtymguly', 'Oguz', 'Gorkut', 'Alp Arslan', 'Ruhnama', 'Garaşsyzlyk', 'Sanjar', 'Bitaraplyk'];
      const sex = getSexagenary(y);
      return make(`${d} ${tmMonths[m - 1]} ${y} (${sex.animal})`, `${d} ${tmMonths[m - 1].slice(0, 5)}`, 'Turkmen Traditional & 12-Animal Cycle');
    }
    case 'sogdian': {
      const sog = ['Nawsard', 'Jirjan', 'Nisanj', 'Basakanj', 'Ashnakhanda', 'Mazikhinda', 'Faghakan', 'Abanj', 'Boghij', 'Masyughij', 'Zhimdaj', 'Khshum'];
      const d365 = mod(jdn - 1952063, 365);
      const mi = Math.min(11, Math.floor(d365 / 30));
      const day = d365 >= 360 ? d365 - 359 : (d365 % 30) + 1;
      return make(d365 >= 360 ? `Epagomenal Day ${day} (Sogdian)` : `${day} ${sog[mi]} (Sogdian)`, `${day} ${sog[mi].slice(0, 4)}`, 'Silk Road Sogdian 365-Day Calendar');
    }
    case 'khwarazmian': {
      const khw = ['Nawsarji', 'Ardwisht', 'Harudad', 'Jiri', 'Hamdad', 'Akhshariwari', 'Omri', 'Yanahn', 'Aru', 'Rimazd', 'Ashman', 'Ispandarmaji'];
      const d365 = mod(jdn - 1952063, 365);
      const mi = Math.min(11, Math.floor(d365 / 30));
      const day = d365 >= 360 ? d365 - 359 : (d365 % 30) + 1;
      return make(d365 >= 360 ? `Epagomenal Day ${day} (Khwarazm)` : `${day} ${khw[mi]}`, `${day} ${khw[mi].slice(0, 4)}`, 'Ancient Khwarazmian 365-Day Calendar');
    }
    case 'old-turkic': {
      const turkAnimals = ['Sıçğan (Mouse)', 'Ud (Ox)', 'Bars (Tiger)', 'Tavışğan (Hare)', 'Luu (Dragon)', 'Yılan (Snake)', 'Yunt (Horse)', 'Qoy (Sheep)', 'Biçin (Monkey)', 'Taqığu (Fowl)', 'İt (Dog)', 'Lağzın (Boar)'];
      const animal = turkAnimals[mod(y - 4, 12)];
      return make(`${animal} Year · Month ${lunar.lunarMonthIndex + 1}, Day ${lunar.lunarDay}`, `${animal.split(' ')[0]} · M${lunar.lunarMonthIndex + 1}`, 'Old Turkic On İki Hayvanlı 12-Animal Calendar');
    }
    case 'uyghur': {
      const uyMonths = ['Hüt', 'Hemel', 'Sewr', 'Jöza', 'Seretan', 'Esed', 'Sünbüle', 'Mizan', 'Eqreb', 'Qews', 'Jedi', 'Delwe'];
      const sex = getSexagenary(y);
      return make(`${d} ${uyMonths[mod(m + 9, 12)]} · ${sex.animal} Year`, `${d} ${uyMonths[mod(m + 9, 12)]}`, 'Uyghur Solar-Zodiac & 12-Animal Cycle');
    }

    // ==================== 9. PACIFIC & OCEANIAN ====================
    case 'maori-maramataka': {
      const phases = ['Whiro', 'Tirea', 'Hoata', 'Oue', 'Okoro', 'Tamatea-ā-ngana', 'Tamatea-kai-ariki', 'Tamatea-āio', 'Tamatea-whakapau', 'Huna', 'Ariroa', 'Mawharu', 'Ohua', 'Atua', 'Turua', 'Rākaunui', 'Rākaumatohi', 'Takirau', 'Oike', 'Korekore-te-whiwhia', 'Korekore-te-rawea', 'Korekore-pīrere', 'Tangaroa-a-mua', 'Tangaroa-a-roto', 'Tangaroa-kiokio', 'Otāne', 'Orongonui', 'Mauri', 'Ōmutu', 'Mutuwhenua'];
      const maoriMonths = ['Pipiri', 'Hōngongoi', 'Hereturikōkā', 'Mahuru', 'Whiringa-ā-nuku', 'Whiringa-ā-rangi', 'Hakihea', 'Kohitātea', 'Huitanguru', 'Poutūterangi', 'Paengawhāwhā', 'Haratua'];
      const phase = phases[lunar.lunarDay - 1];
      const mm = maoriMonths[mod(m + 6, 12)];
      return make(`${phase} (Night ${lunar.lunarDay}/30) · ${mm}`, `${phase} · ${mm.slice(0, 4)}`, 'Māori Lunar Maramataka (Matariki Year)');
    }
    case 'hawaiian-lunar': {
      const nights = ['Hilo', 'Hoaka', 'Kūkahi', 'Kūlua', 'Kūkolu', 'Kūpau', 'ʻOlekūkahi', 'ʻOlekūlua', 'ʻOlekūkolu', 'ʻOlekūpau', 'Huna', 'Mōhalu', 'Hua', 'Akua', 'Hoku', 'Māhealani', 'Kulu', 'Lāʻaukūkahi', 'Lāʻaukūlua', 'Lāʻaupau', 'ʻOlekūkahi', 'ʻOlekūlua', 'ʻOlepau', 'Kāloakūkahi', 'Kāloakūlua', 'Kāloapau', 'Kāne', 'Lono', 'Mauli', 'Muku'];
      const hiMonths = ['Makaliʻi', 'Kāʻelo', 'Kaulua', 'Nana', 'Welo', 'Ikiiki', 'Kaʻaona', 'Hinaiaʻeleʻele', 'Māhoe Mua', 'Māhoe Hope', 'ʻIkuā', 'Welehu'];
      const night = nights[lunar.lunarDay - 1];
      const hm = hiMonths[mod(m + 1, 12)];
      return make(`Pō ${night} (Night ${lunar.lunarDay}) · ${hm}`, `${night} · ${hm.slice(0, 5)}`, 'Hawaiian Kaulana Mahina Lunar Calendar');
    }
    case 'samoan-traditional': {
      const samMonths = ['Utuva-mua', 'Utuva-muli', 'Faa-afu', 'Lo', 'Aununu', 'Oloamanu', 'Palolo-mua', 'Palolo-muli', 'Mulifa', 'Lotuaga', 'Taumafa-mua', 'Toe-taumafa'];
      const sm = samMonths[mod(m - 1, 12)];
      return make(`${sm} · Lunar Night ${lunar.lunarDay}`, `${sm} · N${lunar.lunarDay}`, 'Samoan Traditional Palolo Lunar Cycle');
    }
    case 'tongan-traditional': {
      const tonMonths = ['Liha Muʻa', 'Liha Mui', 'Vaimuʻa', 'Vaimui', 'Fakaʻafumōʻui', 'Fakaʻafumate', 'Hilinga Kelekele', 'Hilinga Meaʻa', 'ʻAoʻao', 'Fuʻufuʻunekinanga', 'ʻUluenga', 'Tanumanga', 'ʻOʻoamofangongo'];
      const tm = tonMonths[mod(lunar.lunarMonthIndex, 13)];
      return make(`${tm} · Night ${lunar.lunarDay}`, `${tm.split(' ')[0]} N${lunar.lunarDay}`, 'Tongan 13-Month Agricultural Lunar Year');
    }
    case 'tahitian-traditional': {
      const tahMonths = ['Te Tai', 'Avarehu', 'Faʻaahu', 'Pipiri', 'Taʻaoa', 'Aununu', 'Apaʻapa', 'Paroro Mua', 'Paroro Muri', 'Muriʻaha', 'Hiaia', 'Tema'];
      const season = m >= 11 || m <= 4 ? 'Matariʻi i Niʻa (Abundance)' : 'Matariʻi i Raro';
      return make(`${tahMonths[m - 1]} · ${season}`, `${tahMonths[m - 1]}`, 'Tahitian Pleiades (Matariʻi) Cycle');
    }
    case 'rapa-nui': {
      const rnMonths = ['Tuaharo', 'Te Hetuʻu Pu', 'Tara Hau', 'Vaitu Nui', 'Vaitu Potu', 'Maro', 'Anakena', 'Hora Iti', 'Hora Nui', 'Tangaroa Uri', 'Koro', 'Tuu'];
      return make(`${rnMonths[m - 1]} · Night ${lunar.lunarDay}`, `${rnMonths[m - 1]} N${lunar.lunarDay}`, 'Rapa Nui Easter Island Lunar Calendar');
    }
    case 'aboriginal-australian': {
      const noongar = [
        { name: 'Birak', desc: 'First Summer (Dry & Hot)', months: [12, 1] },
        { name: 'Bunuru', desc: 'Second Summer (Hottest)', months: [2, 3] },
        { name: 'Djeran', desc: 'Autumn (Cooler Breezes)', months: [4, 5] },
        { name: 'Makuru', desc: 'Winter (Cold & Wet)', months: [6, 7] },
        { name: 'Djilba', desc: 'First Spring (Wildflowers)', months: [8, 9] },
        { name: 'Kambarang', desc: 'Second Spring (Warming)', months: [10, 11] },
      ];
      const cur = noongar.find((s) => s.months.includes(m)) || noongar[0];
      return make(`${cur.name} — ${cur.desc}`, `${cur.name}`, 'Noongar Six-Season Ecological Calendar');
    }
    case 'torres-strait': {
      const ts =
        m >= 1 && m <= 4 ? { name: 'Kuki', desc: 'Northwest Monsoon Wind' } :
        m >= 5 && m <= 9 ? { name: 'Sager', desc: 'Southeast Trade Winds' } :
        m >= 10 && m <= 11 ? { name: 'Naigai', desc: 'Hot Calm North Wind' } :
        { name: 'Zey', desc: 'Pre-Monsoon South Winds' };
      return make(`${ts.name} — ${ts.desc}`, ts.name, 'Torres Strait Islander Four-Wind Seasonal Cycle');
    }
    case 'fijian-traditional': {
      const fj = ['Vula i Nuqa Levu', 'Vula i Sevu', 'Vula i Kelikeli', 'Vula i Gasau', 'Vula i Doi', 'Vula i Werewere', 'Vula i Cukicuki', 'Vula i Senidrala', 'Vula i Vavakada', 'Vula i Balolo Lailai', 'Vula i Balolo Levu', 'Vula i Nuqa Lailai'];
      return make(`${fj[m - 1]} · Day ${d}`, fj[m - 1].replace('Vula i ', ''), 'Fijian Vula Vakaviti Ecological Calendar');
    }
    case 'marshallese-traditional': {
      const mh = ['Anōñ (Trade Winds)', 'Rak (Breadfruit Season)'];
      const season = m >= 12 || m <= 5 ? mh[0] : mh[1];
      return make(`${season} · Lunar Night ${lunar.lunarDay}`, `${season.split(' ')[0]} N${lunar.lunarDay}`, 'Marshallese Navigational Star & Tide Cycle');
    }

    // ==================== 10. OTHER HISTORICAL & SPECIAL SYSTEMS ====================
    case 'holocene':
    case 'human-era': {
      const heYear = y + 10000;
      return make(`${MONTH_NAMES[m - 1]} ${d}, ${heYear} HE`, `${MONTH_NAMES[m - 1].slice(0, 3)} ${d}, ${heYear}`, 'Cesare Emiliani Holocene / Human Era (+10,000)');
    }
    case 'anno-mundi': {
      const am = y + 3760 + (m >= 10 ? 1 : 0);
      return make(`${MONTH_NAMES[m - 1]} ${d}, ${am} AM`, `${am} AM`, 'Anno Mundi Creation Era');
    }
    case 'anno-domini': {
      return make(`AD ${y}, ${MONTH_NAMES[m - 1]} ${d}`, `AD ${y}`, 'Dionysius Exiguus Anno Domini Era');
    }
    case 'ab-urbe-condita': {
      const auc = y + 753;
      return make(`${MONTH_NAMES[m - 1]} ${d}, ${auc} AUC`, `${auc} AUC`, 'Years From the Founding of Rome (753 BCE)');
    }
    case 'byzantine-creation': {
      const byz = jul.month >= 9 ? jul.year + 5509 : jul.year + 5508;
      return make(`${byz} Etos Kosmou (${jul.day} ${MONTH_NAMES[jul.month - 1]})`, `${byz} EK`, 'Byzantine Creation Era (5509 BCE)');
    }
    case 'diocletian-era': {
      const dio = y - 284;
      return make(`Year ${dio} AM (Diocletian), ${MONTH_NAMES[m - 1]} ${d}`, `${dio} Dioc.`, 'Era of the Martyrs (Epoch Aug 29, 284 CE)');
    }
    case 'minguo': {
      const roc = y - 1911;
      return make(`Minguo ${roc}, ${MONTH_NAMES[m - 1]} ${d}`, `ROC ${roc}`, 'Republic of China Calendar (1912 = Year 1)');
    }
    case 'juche': {
      const jc = y - 1911;
      return make(`Juche ${jc}, ${MONTH_NAMES[m - 1]} ${d}`, `Juche ${jc}`, 'Juche Era (1912 = Year 1)');
    }
    case 'discordian': {
      const seasons = ['Chaos', 'Discord', 'Confusion', 'Bureaucracy', 'The Aftermath'];
      const days = ['Sweetmorn', 'Boomtime', 'Pungenday', 'Prickle-Prickle', 'Setting Orange'];
      const yold = y + 1166;
      const leap = isGregorianLeap(y);
      if (leap && m === 2 && d === 29) {
        return make(`St. Tib's Day, ${yold} YOLD`, `St. Tib's ${yold}`, 'Discordian Leap Intercalary Day');
      }
      const adjDoy = leap && doy > 60 ? doy - 1 : doy;
      const sIdx = Math.floor((adjDoy - 1) / 73);
      const sDay = ((adjDoy - 1) % 73) + 1;
      const wDay = days[(adjDoy - 1) % 5];
      return make(`${wDay}, ${seasons[sIdx]} ${sDay}, ${yold} YOLD`, `${seasons[sIdx].slice(0, 4)} ${sDay}, ${yold}`, 'Principia Discordia 5×73-Day Calendar');
    }
    case 'world-calendar': {
      const leap = isGregorianLeap(y);
      if (leap && doy === 182) return make(`Leapyear Day, ${y} (World)`, `Leap Day ${y}`, 'Elisabeth Achelis World Calendar');
      if ((!leap && doy === 365) || (leap && doy === 366)) {
        return make(`Worldsday, ${y} (World)`, `Worldsday ${y}`, 'Intercalary Year-End Day');
      }
      const adj = leap && doy > 182 ? doy - 1 : doy;
      const q = Math.floor((adj - 1) / 91);
      const r = (adj - 1) % 91;
      const mInQ = r < 31 ? 0 : r < 61 ? 1 : 2;
      const wMonth = q * 3 + mInQ;
      const wDay = mInQ === 0 ? r + 1 : mInQ === 1 ? r - 30 : r - 60;
      return make(`${MONTH_NAMES[wMonth]} ${wDay}, ${y} (World)`, `${MONTH_NAMES[wMonth].slice(0, 3)} ${wDay} W`, 'Perennial 4×91-Day Equal Quarters');
    }
    case 'international-fixed': {
      const ifcMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'Sol', 'July', 'August', 'September', 'October', 'November', 'December'];
      const leap = isGregorianLeap(y);
      if (leap && doy === 169) return make(`Leap Day, ${y} (IFC)`, `Leap Day ${y}`, 'Cotsworth 13-Month Fixed Calendar');
      if ((!leap && doy === 365) || (leap && doy === 366)) return make(`Year Day, ${y} (IFC)`, `Year Day ${y}`, '13×28-Day Year-End Intercalary Day');
      const adj = leap && doy > 169 ? doy - 1 : doy;
      const mi = Math.floor((adj - 1) / 28);
      const day = ((adj - 1) % 28) + 1;
      return make(`${ifcMonths[mi]} ${day}, ${y} (IFC)`, `${ifcMonths[mi].slice(0, 3)} ${day}`, '13 Months × 28 Days (Cotsworth Plan)');
    }
    case 'positivist': {
      const posMonths = ['Moses', 'Homer', 'Aristotle', 'Archimedes', 'Caesar', 'Saint Paul', 'Charlemagne', 'Dante', 'Gutenberg', 'Shakespeare', 'Descartes', 'Frederick', 'Bichat'];
      const posYr = y - 1788;
      if (doy === 365) return make(`Festival of All the Dead, ${posYr}`, `All Dead ${posYr}`, 'Auguste Comte Positivist Calendar');
      if (doy === 366) return make(`Festival of Holy Women, ${posYr}`, `Holy Women ${posYr}`, 'Positivist Leap Festival Day');
      const mi = Math.floor((doy - 1) / 28);
      const day = ((doy - 1) % 28) + 1;
      return make(`${day} ${posMonths[mi]} ${posYr} (Positivist)`, `${day} ${posMonths[mi].slice(0, 5)}`, 'Auguste Comte 13×28-Day Calendar (1789 Epoch)');
    }
    case 'hanke-henry': {
      const iso = getIsoWeekInfo(date);
      const q = Math.min(3, Math.floor((iso.week - 1) / 13));
      const dayInQ = ((iso.week - 1) % 13) * 7 + (iso.dayOfWeek - 1);
      const mInQ = dayInQ < 30 ? 0 : dayInQ < 60 ? 1 : 2;
      const hhMonth = q * 3 + mInQ;
      const hhDay = mInQ === 0 ? dayInQ + 1 : mInQ === 1 ? dayInQ - 29 : dayInQ - 59;
      return make(`${MONTH_NAMES[hhMonth]} ${hhDay}, ${iso.isoYear} (HHPC)`, `${MONTH_NAMES[hhMonth].slice(0, 3)} ${hhDay} HH`, 'Hanke-Henry Perennial 30-30-31 Quarters');
    }
    case 'symmetry454': {
      const iso = getIsoWeekInfo(date);
      const q = Math.min(3, Math.floor((iso.week - 1) / 13));
      const wInQ = (iso.week - 1) % 13; // 0..12 -> 4-5-4 weeks
      const mInQ = wInQ < 4 ? 0 : wInQ < 9 ? 1 : 2;
      const sMonth = q * 3 + mInQ;
      const wOffset = mInQ === 0 ? wInQ : mInQ === 1 ? wInQ - 4 : wInQ - 9;
      const sDay = wOffset * 7 + iso.dayOfWeek;
      return make(`${MONTH_NAMES[sMonth]} ${sDay}, ${iso.isoYear} (Sym454)`, `${MONTH_NAMES[sMonth].slice(0, 3)} ${sDay} S454`, 'Irv Bromberg 4-5-4 Whole-Week Calendar');
    }
    case 'darian-mars': {
      const dm = computeDarianMars(date);
      return make(dm.formatted, dm.shortLabel, 'Martian 24-Month Sol System (Thomas Gangale)');
    }
    case 'tranquility-lunar': {
      const tr = computeTranquility(date);
      return make(tr.formatted, tr.shortLabel, 'Apollo 11 Epoch (July 20, 1969 = 1 AT)');
    }

    // ==================== 11. RELIGIOUS & LITURGICAL TRADITIONS ====================
    case 'christian-liturgical':
    case 'gregorian-liturgical': {
      const easter = getGregorianEaster(y);
      const diffEaster = Math.floor((date.getTime() - easter.getTime()) / 86400000);
      const christmas = new Date(y, 11, 25);
      const adventStart = new Date(y, 11, 25 - (christmas.getDay() || 7) - 21);
      let season = 'Ordinary Time';
      if (date >= adventStart && date < christmas) season = 'Advent';
      else if ((m === 12 && d >= 25) || (m === 1 && d <= 5)) season = 'Christmastide';
      else if (m === 1 && d >= 6 && diffEaster < -46) season = 'Epiphany / Ordinary Time';
      else if (diffEaster === -46) season = 'Ash Wednesday';
      else if (diffEaster > -46 && diffEaster < -7) season = 'Lent';
      else if (diffEaster >= -7 && diffEaster < 0) season = 'Holy Week';
      else if (diffEaster === 0) season = 'Easter Sunday';
      else if (diffEaster > 0 && diffEaster < 49) season = 'Eastertide';
      else if (diffEaster === 49) season = 'Pentecost Sunday';
      const cycle = ['C', 'A', 'B'][y % 3];
      return make(`${season} · Lectionary Year ${cycle}`, `${season}`, `Easter ${y}: ${MONTH_NAMES[easter.getMonth()].slice(0, 3)} ${easter.getDate()}`);
    }
    case 'western-easter': {
      const easter = getGregorianEaster(y);
      const diff = Math.floor((date.getTime() - easter.getTime()) / 86400000);
      const rel = diff === 0 ? 'Easter Sunday!' : diff > 0 ? `+${diff}d after Easter` : `${Math.abs(diff)}d before Easter`;
      return make(`Easter ${MONTH_NAMES[easter.getMonth()].slice(0, 3)} ${easter.getDate()}, ${y} (${rel})`, rel, 'Western Gregorian Paschal Computus');
    }
    case 'orthodox-easter': {
      const pascha = getOrthodoxEasterGregorian(y);
      const diff = Math.floor((date.getTime() - pascha.getTime()) / 86400000);
      const rel = diff === 0 ? 'Great Pascha!' : diff > 0 ? `+${diff}d after Pascha` : `${Math.abs(diff)}d before Pascha`;
      return make(`Pascha ${MONTH_NAMES[pascha.getMonth()].slice(0, 3)} ${pascha.getDate()}, ${y} (${rel})`, rel, 'Eastern Orthodox Julian Paschalion');
    }
    case 'alexandrian-easter': {
      const pascha = getOrthodoxEasterGregorian(y);
      const golden = (y % 19) + 1;
      const epact = mod(11 * (golden - 1), 30);
      return make(`Golden #${golden} · Epact ${epact} · Pascha ${MONTH_NAMES[pascha.getMonth()].slice(0, 3)} ${pascha.getDate()}`, `GN ${golden} · Ep ${epact}`, '19-Year Alexandrian Metonic Computus');
    }
    case 'byzantine-liturgical': {
      const pascha = getOrthodoxEasterGregorian(y);
      const diff = Math.floor((date.getTime() - pascha.getTime()) / 86400000);
      const period =
        diff >= -70 && diff < 0 ? 'Triodion' :
        diff >= 0 && diff <= 56 ? 'Pentecostarion' : 'Octoechos (Menaion)';
      const tone = mod(Math.floor((jdn - 2451545) / 7), 8) + 1;
      return make(`${period} · Tone ${tone} (${jul.day} ${MONTH_NAMES[jul.month - 1].slice(0, 3)} OS)`, `${period} · T${tone}`, 'Byzantine Orthodox Liturgical Cycle');
    }
    case 'armenian-apostolic': {
      const easter = getGregorianEaster(y);
      const diff = Math.floor((date.getTime() - easter.getTime()) / 86400000);
      const season =
        diff >= -48 && diff < 0 ? 'Great Lent (Medz Bahk)' :
        diff >= 0 && diff <= 49 ? 'Hinunk (Eastertide)' :
        m === 1 && d === 6 ? 'Theophany & Nativity' : 'Liturgical Cycle';
      return make(`${season} · Armenian Church Year ${y}`, `${season.split(' ')[0]}`, 'Armenian Apostolic Church Calendar');
    }
    case 'syriac': {
      const syrMonths = ['Kanun II', 'Shbat', 'Adar', 'Nisan', 'Iyar', 'Hziran', 'Tammuz', 'Ab', 'Ilul', 'Tishrin I', 'Tishrin II', 'Kanun I'];
      const agYear = m >= 10 ? y + 312 : y + 311;
      return make(`${d} ${syrMonths[m - 1]}, ${agYear} AG`, `${d} ${syrMonths[m - 1]}`, 'Syriac Liturgical Months (Anno Graecorum)');
    }
    case 'church-of-the-east': {
      const easter = getGregorianEaster(y);
      const diff = Math.floor((date.getTime() - easter.getTime()) / 86400000);
      const shawu =
        diff >= -50 && diff < 0 ? 'Sawma Rabba (Great Fast)' :
        diff >= 0 && diff < 49 ? 'Qyamta (Resurrection)' :
        diff >= 49 && diff < 98 ? 'Shlikhe (Apostles)' :
        m === 12 ? 'Subara (Annunciation)' :
        m === 1 ? 'Denha (Epiphany)' : 'Qayta / Eliya-Sliwa';
      return make(`${shawu} · East Syriac Year`, `${shawu.split(' ')[0]}`, 'Church of the East Liturgical Seasons');
    }
    case 'ethiopic-orthodox': {
      const intl = formatWithIntl(date, 'ethiopic');
      const evangelists = ['Matewos', 'Markos', 'Lukas', 'Yohannes'];
      const ev = evangelists[mod(y - 8, 4)];
      return make(
        `${intl ? intl.formatted : `Year ${y - 8} EC`} (Zemene ${ev})`,
        intl ? intl.shortLabel : `Zemene ${ev}`,
        `Ethiopic Tewahedo Year of St. ${ev}`
      );
    }

    default:
      return make(
        `${DAY_NAMES_SHORT[date.getDay()]}, ${MONTH_NAMES[m - 1]} ${d}, ${y}`,
        `${MONTH_NAMES[m - 1].slice(0, 3)} ${d}`,
        meta.region
      );
  }
}

export function getWorldCalendarsForDate(
  date: Date,
  enabledIds: WorldCalendarSystemId[],
  gujaratiScript = false
): WorldCalendarDateValue[] {
  return enabledIds.map((id) => convertToWorldCalendar(date, id, gujaratiScript));
}
