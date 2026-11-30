export type ViewMode = 'day' | '3days' | '5days' | 'week' | 'month';

export type CalendarColorKey =
  | 'blue'
  | 'purple'
  | 'green'
  | 'amber'
  | 'orange'
  | 'coral'
  | 'gray'
  | 'crimson'
  | 'saffron'
  | 'marigold'
  | 'indigo'
  | 'teal';

export type CalendarLayerType = 'personal' | 'cultural' | 'google' | 'world' | 'custom';

export type EventCategory =
  | 'event'
  | 'birthday'
  | 'memorial'
  | 'workspace'
  | 'plan';

export type RecurrenceFrequency = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface EventRecurrence {
  frequency: RecurrenceFrequency;
  interval?: number;
  daysOfWeek?: number[]; // 0 = Sun, 1 = Mon, ...
  until?: string; // YYYY-MM-DD
  count?: number;
}

export interface EventReminder {
  id: string;
  minutes: number;
  method: 'popup' | 'notification' | 'email';
}

export interface EventAttendee {
  email: string;
  name?: string;
  status?: 'accepted' | 'declined' | 'tentative' | 'needsAction';
}

export interface CalendarLayer {
  id: string;
  name: string;
  groupId: string;
  color: CalendarColorKey;
  visible: boolean;
  type: CalendarLayerType;
  icon?: 'plane' | 'check' | 'calendar' | 'cake' | 'flower' | 'briefcase';
  description?: string;
  /** Original Google Calendar ID & hex color if synced from Google */
  googleCalendarId?: string;
  customHex?: string;
  primary?: boolean;
}

export interface CalendarGroup {
  id: string;
  label: string;
  isCulturalGroup?: boolean;
  isGoogleGroup?: boolean;
}

export interface CalendarEvent {
  id: string;
  title: string;
  calendarId: string;
  category?: EventCategory;
  /** YYYY-MM-DD */
  startDate: string;
  /** YYYY-MM-DD (inclusive, same as startDate for single-day) */
  endDate: string;
  allDay: boolean;
  /** Minutes from midnight (0 - 1440) when allDay is false */
  startMinutes: number;
  endMinutes: number;
  status?: 'confirmed' | 'tentative';
  location?: string;
  notes?: string;
  attendees?: string[];
  attendeesList?: EventAttendee[];
  recurrence?: EventRecurrence;
  reminders?: EventReminder[];
  color?: CalendarColorKey;
  timezone?: string;
  source?: 'local' | 'google';
  googleCalendarId?: string;
  googleEventId?: string;
}

export type FestivalLayerId =
  | 'indian-festivals'
  | 'gujarati-calendar'
  | 'global-days'
  | 'world-observances'
  | 'national-holidays';

export interface FestivalItem {
  id: string;
  title: string;
  gujaratiTitle?: string;
  /** YYYY-MM-DD */
  date: string;
  layerId: FestivalLayerId;
  categoryLabel: string;
  description: string;
  region?: string;
  isMajor?: boolean;
  calendarSystemId?: WorldCalendarSystemId;
  observational?: boolean;
}

export interface GujaratiPanchang {
  dateKey: string;
  vikramSamvat: number;
  shakaYear: number;
  monthEn: string;
  monthGu: string;
  isAdhik: boolean;
  pakshaEn: 'Sud' | 'Vad';
  pakshaGu: 'સુદ' | 'વદ';
  tithiNum: number; // 1..15
  tithiEn: string;
  tithiGu: string;
  vaarEn: string;
  vaarGu: string;
  nakshatraEn: string;
  nakshatraGu: string;
  yogaEn: string;
  karanaEn: string;
  rituEn: string;
  samvatsaraEn: string;
  rahuKaal: string;
  abhijitMuhurat: string;
  moonIllumination: number; // 0..100
  moonPhaseLabel: string;
  specialTithi?: {
    nameEn: string;
    nameGu: string;
    significance: string;
  };
  shortLabelEn: string;
  shortLabelGu: string;
}

export type WorldCalendarStatus =
  | 'Active'
  | 'Regional'
  | 'Historical'
  | 'Reconstructed'
  | 'Specialized';

export type WorldCalendarGroupId =
  | 'indian'
  | 'religious-me'
  | 'asian'
  | 'african'
  | 'western'
  | 'mesopotamian'
  | 'indigenous-american'
  | 'central-asian'
  | 'pacific'
  | 'special-historical'
  | 'liturgical';

export type WorldCalendarSystemId =
  // 1. Indian Calendars
  | 'indian-festivals'
  | 'hindu-purnimanta'
  | 'vikram-samvat'
  | 'shaka-samvat'
  | 'indian-saka'
  | 'tamil'
  | 'bengali'
  | 'malayalam'
  | 'telugu-panchangam'
  | 'kannada-panchanga'
  | 'odia-panji'
  | 'kashmiri-hindu'
  | 'gujarati-vikram'
  | 'assamese-bhaskarabda'
  | 'nepali-bs'
  | 'maithili'
  | 'tulu'
  | 'manipuri-meitei'
  // 2. Religious & Middle Eastern Calendars (12)
  | 'islamic-hijri'
  | 'umm-al-qura'
  | 'tabular-islamic'
  | 'hebrew'
  | 'samaritan'
  | 'bahai'
  | 'zoroastrian'
  | 'fasli'
  | 'qadimi'
  | 'shahanshahi'
  | 'solar-hijri'
  | 'yazdegerdi'
  // 3. East & Southeast Asian Calendars (19)
  | 'chinese'
  | 'japanese-traditional'
  | 'japanese'
  | 'korean-traditional'
  | 'korean'
  | 'vietnamese'
  | 'thai-solar'
  | 'thai-lunar'
  | 'cambodian-buddhist'
  | 'lao-buddhist'
  | 'burmese'
  | 'balinese-pawukon'
  | 'balinese-saka'
  | 'tibetan'
  | 'mongolian-traditional'
  | 'javanese'
  | 'sundanese'
  | 'dai'
  | 'vietnamese-canchi'
  // 4. African Calendars (12)
  | 'ethiopian'
  | 'coptic'
  | 'ancient-egyptian-civil'
  | 'ancient-egyptian-lunar'
  | 'akan'
  | 'igbo'
  | 'yoruba'
  | 'berber-amazigh'
  | 'oromo'
  | 'somali'
  | 'swahili-traditional'
  | 'akan-akanaba'
  // 5. Western & European Calendars (26)
  | 'gregorian'
  | 'julian'
  | 'revised-julian'
  | 'iso-week'
  | 'roman-republican'
  | 'roman-julian'
  | 'byzantine'
  | 'french-republican'
  | 'french-revolutionary'
  | 'swedish'
  | 'old-style-english'
  | 'new-style-english'
  | 'attic-greek'
  | 'alexandrian'
  | 'macedonian'
  | 'gallic'
  | 'celtic-coligny'
  | 'icelandic'
  | 'spartan'
  | 'athenian'
  | 'delphic'
  | 'olympiad'
  | 'florentine'
  | 'venetian'
  | 'russian-old-style'
  | 'republican-roman'
  // 6. Ancient Mesopotamian & Near Eastern Calendars (13)
  | 'sumerian'
  | 'babylonian'
  | 'assyrian'
  | 'akkadian'
  | 'neo-babylonian'
  | 'seleucid'
  | 'parthian'
  | 'nabataean'
  | 'qumran-364'
  | 'ugaritic'
  | 'phoenician'
  | 'hittite'
  | 'ancient-persian'
  // 7. Indigenous American & Mesoamerican Calendars (16)
  | 'maya-tzolkin'
  | 'maya-haab'
  | 'maya-long-count'
  | 'aztec-xiuhpohualli'
  | 'aztec-tonalpohualli'
  | 'aztec-calendar-round'
  | 'zapotec'
  | 'mixtec'
  | 'olmec'
  | 'inca'
  | 'andean-agricultural'
  | 'mapuche'
  | 'haudenosaunee-seasonal'
  | 'lakota-seasonal'
  | 'hopi'
  | 'pawnee'
  // 8. Central Asian & Caucasian Calendars (10)
  | 'kurdish'
  | 'armenian'
  | 'georgian'
  | 'azerbaijani-traditional'
  | 'bahai-regional'
  | 'turkmen-traditional'
  | 'sogdian'
  | 'khwarazmian'
  | 'old-turkic'
  | 'uyghur'
  // 9. Pacific & Oceanian Calendars (10)
  | 'maori-maramataka'
  | 'hawaiian-lunar'
  | 'samoan-traditional'
  | 'tongan-traditional'
  | 'tahitian-traditional'
  | 'rapa-nui'
  | 'aboriginal-australian'
  | 'torres-strait'
  | 'fijian-traditional'
  | 'marshallese-traditional'
  // 10. Other Historical & Special Calendar Systems (18)
  | 'holocene'
  | 'human-era'
  | 'anno-mundi'
  | 'anno-domini'
  | 'ab-urbe-condita'
  | 'byzantine-creation'
  | 'seleucid-era'
  | 'diocletian-era'
  | 'minguo'
  | 'juche'
  | 'discordian'
  | 'world-calendar'
  | 'international-fixed'
  | 'positivist'
  | 'hanke-henry'
  | 'symmetry454'
  | 'darian-mars'
  | 'tranquility-lunar'
  // 11. Religious & Liturgical Traditions (10)
  | 'christian-liturgical'
  | 'western-easter'
  | 'orthodox-easter'
  | 'alexandrian-easter'
  | 'gregorian-liturgical'
  | 'byzantine-liturgical'
  | 'armenian-apostolic'
  | 'syriac'
  | 'church-of-the-east'
  | 'ethiopic-orthodox';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  provider: 'email' | 'google' | 'apple';
  emailVerified: boolean;
  primaryCalendarId?: string;
  timezone?: string;
  createdAt: string;
}

export interface CalendarTask {
  id: string;
  title: string;
  dueDate?: string;
  dueTime?: string;
  completed: boolean;
  priority?: 'low' | 'medium' | 'high';
  notes?: string;
  category?: string;
  createdAt: string;
}

export interface WorldCalendarSystemMeta {
  id: WorldCalendarSystemId;
  name: string;
  group: WorldCalendarGroupId;
  region: string;
  status: WorldCalendarStatus;
  wikiUrl: string;
  defaultEnabled: boolean;
}

export interface WorldCalendarDateValue {
  id: WorldCalendarSystemId;
  name: string;
  group: WorldCalendarGroupId;
  status: WorldCalendarStatus;
  formatted: string;
  shortLabel: string;
  detail: string;
  wikiUrl: string;
}

export interface TimezoneOption {
  id: string;
  abbr: string;
  label: string;
  offsetMinutes: number;
}

export interface AvailabilitySlot {
  id: string;
  dateKey: string;
  startMinutes: number;
  endMinutes: number;
}

export interface GoogleUserProfile {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}

export interface PendingGoogleMutation {
  type: 'create' | 'update' | 'delete';
  title: string;
  calendarName: string;
  dateSummary: string;
  details?: string;
  onConfirm: () => Promise<void>;
}
