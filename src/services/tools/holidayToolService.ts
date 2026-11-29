import { FestivalItem, WorldCalendarSystemId } from '../../types/calendar';
import { getAllFestivalsForYear } from '../../data/festivalsAndDays';
import { getAllWorldCalendarEventsForYear } from '../../data/worldCalendarEvents';
import { WORLD_CALENDAR_SYSTEMS } from '../../data/worldCalendars';
import { HOLIDAY_REGIONS, HolidayRegionCode } from '../../utils/deviceUtils';
import { WEEKDAY_FULL, formatISODate, parseISODateStrict } from './dateService';

export type HolidayCategoryFilter =
  | 'all'
  | 'public'
  | 'religious'
  | 'cultural'
  | 'international';

export interface EnrichedHolidayItem {
  id: string;
  date: string;
  weekday: string;
  title: string;
  category: Exclude<HolidayCategoryFilter, 'all'>;
  categoryLabel: string;
  description: string;
  applicability: string;
  observational: boolean;
  calendarSystemId?: WorldCalendarSystemId;
  calendarSystemName?: string;
  isMajor: boolean;
}

const SYSTEM_NAME_BY_ID = new Map<WorldCalendarSystemId, string>(
  WORLD_CALENDAR_SYSTEMS.map((s) => [s.id, s.name])
);

export const COUNTRY_SUBREGIONS: Record<HolidayRegionCode, string[]> = {
  IN: ['All India', 'Gujarat', 'Maharashtra', 'Tamil Nadu', 'Kerala', 'West Bengal', 'Punjab', 'Karnataka', 'Odisha', 'Assam'],
  US: ['Federal (All States)', 'California', 'New York', 'Texas', 'Massachusetts'],
  GB: ['United Kingdom (All)', 'England & Wales', 'Scotland', 'Northern Ireland'],
  CA: ['Federal (All Provinces)', 'Ontario', 'Quebec', 'British Columbia', 'Alberta'],
  AU: ['National (All States)', 'New South Wales', 'Victoria', 'Queensland'],
  EU: ['European Union (All)', 'Germany', 'France', 'Italy', 'Spain', 'Netherlands'],
  JP: ['National (All Prefectures)'],
  AE: ['All Emirates (UAE)', 'Dubai', 'Abu Dhabi'],
  SG: ['National (Singapore)'],
  GLOBAL: ['Worldwide'],
};

function classifyCategory(item: FestivalItem): Exclude<HolidayCategoryFilter, 'all'> {
  if (item.layerId === 'national-holidays') return 'public';
  if (item.layerId === 'global-days') return 'international';
  const text = `${item.title} ${item.categoryLabel} ${item.description}`.toLowerCase();
  if (
    text.includes('eid') ||
    text.includes('ramadan') ||
    text.includes('muharram') ||
    text.includes('ashura') ||
    text.includes('rosh hashanah') ||
    text.includes('yom kippur') ||
    text.includes('passover') ||
    text.includes('hanukkah') ||
    text.includes('easter') ||
    text.includes('christmas') ||
    text.includes('lent') ||
    text.includes('vesak') ||
    text.includes('shivaratri') ||
    text.includes('janmashtami') ||
    text.includes('mahavir') ||
    text.includes('gurpurab') ||
    text.includes('ridván') ||
    text.includes('liturgical') ||
    text.includes('hebrew') ||
    text.includes('islamic') ||
    text.includes('jain') ||
    text.includes('buddhist') ||
    text.includes('sikh')
  ) {
    return 'religious';
  }
  return 'cultural';
}

function inferCalendarSystemId(item: FestivalItem): WorldCalendarSystemId | undefined {
  if (item.calendarSystemId) return item.calendarSystemId;
  const text = `${item.categoryLabel} ${item.title}`.toLowerCase();
  if (text.includes('gujarati')) return 'gujarati-vikram';
  if (text.includes('islamic') || text.includes('hijri') || text.includes('ramadan') || text.includes('eid')) return 'islamic-hijri';
  if (text.includes('hebrew') || text.includes('rosh') || text.includes('yom kippur') || text.includes('passover')) return 'hebrew';
  if (text.includes('east asian') || text.includes('lunar new year') || text.includes('mid-autumn')) return 'chinese';
  if (text.includes('tibetan') || text.includes('losar')) return 'tibetan';
  if (text.includes('balinese') || text.includes('nyepi')) return 'balinese-saka';
  if (text.includes('solar hijri') || text.includes('nowruz')) return 'solar-hijri';
  if (text.includes('parsi') || text.includes('zoroastrian')) return 'shahanshahi';
  if (text.includes('nanakshahi') || text.includes('guru nanak')) return 'indian-saka';
  if (text.includes('saka')) return 'indian-saka';
  if (text.includes('indian festival') || text.includes('diwali') || text.includes('holi') || text.includes('navratri')) return 'hindu-purnimanta';
  return undefined;
}

export function getHolidaysForTool(
  year: number,
  countryCode: HolidayRegionCode,
  subregion: string = '',
  category: HolidayCategoryFilter = 'all',
  searchQuery: string = ''
): EnrichedHolidayItem[] {
  const baseItems = getAllFestivalsForYear(year, countryCode);
  const worldItems = getAllWorldCalendarEventsForYear(year);

  const regionLabel = HOLIDAY_REGIONS.find((r) => r.code === countryCode)?.label || countryCode;
  const combined: EnrichedHolidayItem[] = [];
  const seen = new Set<string>();

  const ingest = (item: FestivalItem) => {
    // Keep Gujarati tithis out of general holiday finder noise unless major festival
    if (item.categoryLabel === 'Gujarati Tithi') return;
    // If country is not IN, skip India-specific regional layer unless international or world calendar
    if (countryCode !== 'IN' && (item.layerId === 'indian-festivals' || item.layerId === 'gujarati-calendar')) {
      return;
    }

    const dedupKey = `${item.date}|${item.title.toLowerCase().slice(0, 22)}`;
    if (seen.has(dedupKey)) return;
    seen.add(dedupKey);

    const parsedDate = parseISODateStrict(item.date);
    const weekday = parsedDate ? WEEKDAY_FULL[parsedDate.getDay()] : '';
    const calId = inferCalendarSystemId(item);
    const cat = classifyCategory(item);
    const isObs =
      Boolean(item.observational) ||
      cat === 'religious' &&
        (calId === 'islamic-hijri' || calId === 'umm-al-qura' || calId === 'hindu-purnimanta' || calId === 'gujarati-vikram');

    combined.push({
      id: item.id,
      date: item.date,
      weekday,
      title: item.title,
      category: cat,
      categoryLabel: item.categoryLabel,
      description: item.description,
      applicability: item.region || (item.layerId === 'national-holidays' ? regionLabel : 'Global / Cultural'),
      observational: isObs,
      calendarSystemId: calId,
      calendarSystemName: calId ? SYSTEM_NAME_BY_ID.get(calId) : undefined,
      isMajor: Boolean(item.isMajor),
    });
  };

  for (const b of baseItems) ingest(b);
  for (const w of worldItems) ingest(w);

  const q = searchQuery.trim().toLowerCase();
  const sub = subregion.trim().toLowerCase();
  const isAllSubregion =
    !sub || sub.startsWith('all ') || sub.startsWith('federal') || sub.startsWith('national') || sub.startsWith('united kingdom') || sub.startsWith('metropolitan') || sub === 'worldwide';

  return combined
    .filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!isAllSubregion) {
        const app = item.applicability.toLowerCase();
        const titleDesc = `${item.title} ${item.description}`.toLowerCase();
        const isNationalOrGlobal =
          item.category === 'public' ||
          item.category === 'international' ||
          app.includes('pan-india') ||
          app.includes('global') ||
          app.includes(regionLabel.toLowerCase());
        if (!isNationalOrGlobal && !app.includes(sub) && !titleDesc.includes(sub)) {
          return false;
        }
      }
      if (q) {
        const hay = `${item.title} ${item.description} ${item.categoryLabel} ${item.applicability} ${item.calendarSystemName || ''}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function getUpcomingHolidays(
  items: EnrichedHolidayItem[],
  fromDate: Date = new Date(),
  limit: number = 6
): EnrichedHolidayItem[] {
  const todayIso = formatISODate(fromDate);
  return items.filter((h) => h.date >= todayIso).slice(0, limit);
}
