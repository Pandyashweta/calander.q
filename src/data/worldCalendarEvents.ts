import { FestivalItem, WorldCalendarSystemId } from '../types/calendar';
import { formatDateKey } from '../utils/dateUtils';
import { WORLD_CALENDAR_SYSTEMS, convertToWorldCalendar } from './worldCalendars';

interface CalendarEventFixedRule {
  mmdd: string;
  title: string;
  description: string;
  calendarIds: WorldCalendarSystemId[];
  categoryLabel: string;
  region?: string;
  isMajor?: boolean;
  observational?: boolean;
}

interface CalendarEventDatedRule {
  date: string; // YYYY-MM-DD
  title: string;
  description: string;
  calendarIds: WorldCalendarSystemId[];
  categoryLabel: string;
  region?: string;
  isMajor?: boolean;
  observational?: boolean;
}

/**
 * Curated multi-year movable/lunisolar events tied directly to specific world calendar systems.
 * Whenever a user enables a calendar system, its own observances automatically appear on the calendar.
 */
const CALENDAR_DATED_EVENTS: CalendarEventDatedRule[] = [
  // ==================== ISLAMIC HIJRI / UMM AL-QURA / TABULAR (2025–2027) ====================
  { date: '2025-01-27', title: 'Isra and Mi’raj (27 Rajab)', description: 'Night Journey and Ascension commemorated across the Islamic world.', calendarIds: ['islamic-hijri', 'umm-al-qura', 'tabular-islamic'], categoryLabel: 'Islamic Hijri', observational: true },
  { date: '2025-03-01', title: '1 Ramadan 1446 AH (Ramadan Begins)', description: 'First day of the sacred month of fasting and prayer.', calendarIds: ['islamic-hijri', 'umm-al-qura', 'tabular-islamic'], categoryLabel: 'Islamic Hijri', isMajor: true, observational: true },
  { date: '2025-03-27', title: 'Laylat al-Qadr (27 Ramadan)', description: 'Night of Power observed during the last ten nights of Ramadan.', calendarIds: ['islamic-hijri', 'umm-al-qura', 'tabular-islamic'], categoryLabel: 'Islamic Hijri', observational: true },
  { date: '2025-03-31', title: 'Eid al-Fitr (1 Shawwal 1446 AH)', description: 'Festival of Breaking the Fast marking the end of Ramadan.', calendarIds: ['islamic-hijri', 'umm-al-qura', 'tabular-islamic'], categoryLabel: 'Islamic Hijri', isMajor: true, observational: true },
  { date: '2025-06-06', title: 'Day of Arafah (9 Dhu al-Hijjah)', description: 'Culminating day of the Hajj pilgrimage.', calendarIds: ['islamic-hijri', 'umm-al-qura', 'tabular-islamic'], categoryLabel: 'Islamic Hijri', observational: true },
  { date: '2025-06-07', title: 'Eid al-Adha (10 Dhu al-Hijjah 1446 AH)', description: 'Festival of Sacrifice celebrated worldwide.', calendarIds: ['islamic-hijri', 'umm-al-qura', 'tabular-islamic'], categoryLabel: 'Islamic Hijri', isMajor: true, observational: true },
  { date: '2025-06-26', title: 'Islamic New Year (1 Muharram 1447 AH)', description: 'First day of the new Hijri year 1447.', calendarIds: ['islamic-hijri', 'umm-al-qura', 'tabular-islamic'], categoryLabel: 'Islamic Hijri', isMajor: true, observational: true },
  { date: '2025-07-05', title: 'Day of Ashura (10 Muharram)', description: 'Day of fasting, remembrance, and historical reflection.', calendarIds: ['islamic-hijri', 'umm-al-qura', 'tabular-islamic'], categoryLabel: 'Islamic Hijri', observational: true },
  { date: '2025-09-04', title: 'Mawlid al-Nabi (12 Rabi’ al-Awwal)', description: 'Commemoration of the birth of Prophet Muhammad.', calendarIds: ['islamic-hijri', 'umm-al-qura', 'tabular-islamic'], categoryLabel: 'Islamic Hijri', observational: true },

  { date: '2026-01-16', title: 'Isra and Mi’raj (27 Rajab)', description: 'Night Journey and Ascension commemorated on 27 Rajab.', calendarIds: ['islamic-hijri', 'umm-al-qura', 'tabular-islamic'], categoryLabel: 'Islamic Hijri', observational: true },
  { date: '2026-02-18', title: '1 Ramadan 1447 AH (Ramadan Begins)', description: 'Start of the sacred month of Ramadan (moon-sighting dependent).', calendarIds: ['islamic-hijri', 'umm-al-qura', 'tabular-islamic'], categoryLabel: 'Islamic Hijri', isMajor: true, observational: true },
  { date: '2026-03-16', title: 'Laylat al-Qadr (27 Ramadan)', description: 'Night of Power observed in the final nights of Ramadan.', calendarIds: ['islamic-hijri', 'umm-al-qura', 'tabular-islamic'], categoryLabel: 'Islamic Hijri', observational: true },
  { date: '2026-03-20', title: 'Eid al-Fitr (1 Shawwal 1447 AH)', description: 'Festival of Breaking the Fast celebrating the completion of Ramadan.', calendarIds: ['islamic-hijri', 'umm-al-qura', 'tabular-islamic'], categoryLabel: 'Islamic Hijri', isMajor: true, observational: true },
  { date: '2026-05-26', title: 'Day of Arafah (9 Dhu al-Hijjah)', description: 'Sacred day of Hajj reflection and prayer.', calendarIds: ['islamic-hijri', 'umm-al-qura', 'tabular-islamic'], categoryLabel: 'Islamic Hijri', observational: true },
  { date: '2026-05-27', title: 'Eid al-Adha (10 Dhu al-Hijjah 1447 AH)', description: 'Festival of Sacrifice observed across Islamic communities.', calendarIds: ['islamic-hijri', 'umm-al-qura', 'tabular-islamic'], categoryLabel: 'Islamic Hijri', isMajor: true, observational: true },
  { date: '2026-06-16', title: 'Islamic New Year (1 Muharram 1448 AH)', description: 'First day of Hijri Year 1448.', calendarIds: ['islamic-hijri', 'umm-al-qura', 'tabular-islamic'], categoryLabel: 'Islamic Hijri', isMajor: true, observational: true },
  { date: '2026-06-25', title: 'Day of Ashura (10 Muharram)', description: 'Tenth day of Muharram observed with fasting and remembrance.', calendarIds: ['islamic-hijri', 'umm-al-qura', 'tabular-islamic'], categoryLabel: 'Islamic Hijri', observational: true },
  { date: '2026-08-25', title: 'Mawlid al-Nabi (12 Rabi’ al-Awwal)', description: 'Commemoration of the birth of Prophet Muhammad.', calendarIds: ['islamic-hijri', 'umm-al-qura', 'tabular-islamic'], categoryLabel: 'Islamic Hijri', observational: true },

  { date: '2027-02-08', title: '1 Ramadan 1448 AH (Ramadan Begins)', description: 'Start of the month of Ramadan.', calendarIds: ['islamic-hijri', 'umm-al-qura', 'tabular-islamic'], categoryLabel: 'Islamic Hijri', isMajor: true, observational: true },
  { date: '2027-03-10', title: 'Eid al-Fitr (1 Shawwal 1448 AH)', description: 'Festival marking the end of Ramadan.', calendarIds: ['islamic-hijri', 'umm-al-qura', 'tabular-islamic'], categoryLabel: 'Islamic Hijri', isMajor: true, observational: true },
  { date: '2027-05-17', title: 'Eid al-Adha (10 Dhu al-Hijjah 1448 AH)', description: 'Festival of Sacrifice.', calendarIds: ['islamic-hijri', 'umm-al-qura', 'tabular-islamic'], categoryLabel: 'Islamic Hijri', isMajor: true, observational: true },
  { date: '2027-06-06', title: 'Islamic New Year (1 Muharram 1449 AH)', description: 'Beginning of Hijri Year 1449.', calendarIds: ['islamic-hijri', 'umm-al-qura', 'tabular-islamic'], categoryLabel: 'Islamic Hijri', isMajor: true, observational: true },

  // ==================== HEBREW & SAMARITAN CALENDARS (2025–2027) ====================
  { date: '2025-02-13', title: 'Tu BiShvat (15 Shevat 5785)', description: 'New Year of the Trees in the Hebrew calendar.', calendarIds: ['hebrew'], categoryLabel: 'Hebrew Calendar' },
  { date: '2025-03-14', title: 'Purim (14 Adar 5785)', description: 'Festive celebration commemorating the Book of Esther.', calendarIds: ['hebrew'], categoryLabel: 'Hebrew Calendar' },
  { date: '2025-04-13', title: 'Passover / Pesach (15 Nisan 5785)', description: 'Eight-day festival commemorating the Exodus from Egypt.', calendarIds: ['hebrew', 'samaritan'], categoryLabel: 'Hebrew Calendar', isMajor: true },
  { date: '2025-06-02', title: 'Shavuot (6 Sivan 5785)', description: 'Festival of Weeks celebrating the giving of the Torah and wheat harvest.', calendarIds: ['hebrew', 'samaritan'], categoryLabel: 'Hebrew Calendar', isMajor: true },
  { date: '2025-08-03', title: 'Tisha B’Av (9 Av 5785)', description: 'Annual fast day of mourning and reflection.', calendarIds: ['hebrew'], categoryLabel: 'Hebrew Calendar' },
  { date: '2025-09-23', title: 'Rosh Hashanah (1 Tishrei 5786)', description: 'Jewish New Year welcoming 5786 AM.', calendarIds: ['hebrew'], categoryLabel: 'Hebrew Calendar', isMajor: true },
  { date: '2025-10-02', title: 'Yom Kippur (10 Tishrei 5786)', description: 'Day of Atonement, holiest day of the Hebrew year.', calendarIds: ['hebrew'], categoryLabel: 'Hebrew Calendar', isMajor: true },
  { date: '2025-10-07', title: 'Sukkot Begins (15 Tishrei 5786)', description: 'Feast of Tabernacles harvest festival.', calendarIds: ['hebrew', 'samaritan'], categoryLabel: 'Hebrew Calendar' },
  { date: '2025-12-15', title: 'Hanukkah Begins (25 Kislev 5786)', description: 'Eight-day Festival of Lights.', calendarIds: ['hebrew'], categoryLabel: 'Hebrew Calendar', isMajor: true },

  { date: '2026-02-02', title: 'Tu BiShvat (15 Shevat 5786)', description: 'New Year of the Trees celebrated with seasonal fruits.', calendarIds: ['hebrew'], categoryLabel: 'Hebrew Calendar' },
  { date: '2026-03-03', title: 'Purim (14 Adar 5786)', description: 'Joyous festival celebrating the reading of the Megillah.', calendarIds: ['hebrew'], categoryLabel: 'Hebrew Calendar' },
  { date: '2026-04-02', title: 'Passover / Pesach (15 Nisan 5786)', description: 'Festival of freedom commemorating the Exodus.', calendarIds: ['hebrew', 'samaritan'], categoryLabel: 'Hebrew Calendar', isMajor: true },
  { date: '2026-05-05', title: 'Lag BaOmer (18 Iyyar 5786)', description: '33rd day of the Counting of the Omer.', calendarIds: ['hebrew'], categoryLabel: 'Hebrew Calendar' },
  { date: '2026-05-22', title: 'Shavuot (6 Sivan 5786)', description: 'Festival of Weeks marking the giving of the Torah.', calendarIds: ['hebrew', 'samaritan'], categoryLabel: 'Hebrew Calendar', isMajor: true },
  { date: '2026-07-23', title: 'Tisha B’Av (9 Av 5786)', description: 'Solemn fast day commemorating historical tragedies.', calendarIds: ['hebrew'], categoryLabel: 'Hebrew Calendar' },
  { date: '2026-09-12', title: 'Rosh Hashanah (1 Tishrei 5787)', description: 'Jewish New Year welcoming 5787 AM.', calendarIds: ['hebrew'], categoryLabel: 'Hebrew Calendar', isMajor: true },
  { date: '2026-09-21', title: 'Yom Kippur (10 Tishrei 5787)', description: 'Day of Atonement observed with fasting and prayer.', calendarIds: ['hebrew'], categoryLabel: 'Hebrew Calendar', isMajor: true },
  { date: '2026-09-26', title: 'Sukkot Begins (15 Tishrei 5787)', description: 'Week-long Feast of Booths.', calendarIds: ['hebrew', 'samaritan'], categoryLabel: 'Hebrew Calendar' },
  { date: '2026-10-04', title: 'Simchat Torah (23 Tishrei 5787)', description: 'Rejoicing in the completion and renewal of the Torah cycle.', calendarIds: ['hebrew'], categoryLabel: 'Hebrew Calendar' },
  { date: '2026-12-05', title: 'Hanukkah Begins (25 Kislev 5787)', description: 'Eight-day Jewish Festival of Lights.', calendarIds: ['hebrew'], categoryLabel: 'Hebrew Calendar', isMajor: true },

  { date: '2027-01-23', title: 'Tu BiShvat (15 Shevat 5787)', description: 'New Year of the Trees.', calendarIds: ['hebrew'], categoryLabel: 'Hebrew Calendar' },
  { date: '2027-03-23', title: 'Purim (14 Adar II 5787)', description: 'Festive Hebrew holiday of Purim.', calendarIds: ['hebrew'], categoryLabel: 'Hebrew Calendar' },
  { date: '2027-04-22', title: 'Passover / Pesach (15 Nisan 5787)', description: 'Festival of Freedom.', calendarIds: ['hebrew', 'samaritan'], categoryLabel: 'Hebrew Calendar', isMajor: true },
  { date: '2027-06-11', title: 'Shavuot (6 Sivan 5787)', description: 'Festival of Weeks.', calendarIds: ['hebrew', 'samaritan'], categoryLabel: 'Hebrew Calendar' },
  { date: '2027-10-02', title: 'Rosh Hashanah (1 Tishrei 5788)', description: 'Jewish New Year welcoming 5788 AM.', calendarIds: ['hebrew'], categoryLabel: 'Hebrew Calendar', isMajor: true },
  { date: '2027-10-11', title: 'Yom Kippur (10 Tishrei 5788)', description: 'Day of Atonement.', calendarIds: ['hebrew'], categoryLabel: 'Hebrew Calendar', isMajor: true },
  { date: '2027-12-25', title: 'Hanukkah Begins (25 Kislev 5788)', description: 'Eight-day Festival of Lights.', calendarIds: ['hebrew'], categoryLabel: 'Hebrew Calendar', isMajor: true },

  // ==================== EAST & SOUTHEAST ASIAN LUNISOLAR (2025–2027) ====================
  { date: '2025-01-29', title: 'Chinese New Year · Seollal · Tết Nguyên Đán', description: 'First day of the Lunar New Year (Wood Snake) across Chinese, Korean, and Vietnamese calendars.', calendarIds: ['chinese', 'korean-traditional', 'vietnamese', 'vietnamese-canchi'], categoryLabel: 'East Asian Lunar', isMajor: true },
  { date: '2025-02-12', title: 'Lantern Festival · Jeongwol Daeboreum', description: 'First full moon of the lunar year celebrated with lanterns and tangyuan.', calendarIds: ['chinese', 'korean-traditional', 'vietnamese'], categoryLabel: 'East Asian Lunar' },
  { date: '2025-02-28', title: 'Losar · Tsagaan Sar (Tibetan & Mongolian New Year)', description: 'Traditional Himalayan and Mongolian Lunar New Year.', calendarIds: ['tibetan', 'mongolian-traditional'], categoryLabel: 'Tibetan & Mongolian', isMajor: true },
  { date: '2025-03-29', title: 'Nyepi (Balinese Saka New Year 1947)', description: 'Bali’s sacred Day of Silence and self-reflection.', calendarIds: ['balinese-saka', 'balinese-pawukon'], categoryLabel: 'Balinese Saka', isMajor: true },
  { date: '2025-05-12', title: 'Vesak · Visakha Bucha · Buddha Purnima', description: 'Full moon celebrating the birth, enlightenment, and passing of the Buddha.', calendarIds: ['thai-solar', 'thai-lunar', 'cambodian-buddhist', 'lao-buddhist', 'burmese', 'tibetan'], categoryLabel: 'Buddhist Calendar', isMajor: true },
  { date: '2025-05-31', title: 'Dragon Boat Festival (Duanwu) · Dano · Tết Đoan Ngọ', description: '5th day of the 5th lunar month celebrated with dragon boat races and zongzi.', calendarIds: ['chinese', 'korean-traditional', 'vietnamese'], categoryLabel: 'East Asian Lunar' },
  { date: '2025-06-27', title: 'Satu Suro (Javanese & Sundanese New Year)', description: 'First day of Suro marking the Javanese Saka New Year.', calendarIds: ['javanese', 'sundanese'], categoryLabel: 'Javanese Calendar', isMajor: true },
  { date: '2025-10-06', title: 'Mid-Autumn Festival · Chuseok · Tết Trung Thu', description: '15th day of the 8th lunar month harvest full-moon celebration.', calendarIds: ['chinese', 'korean-traditional', 'vietnamese', 'japanese-traditional'], categoryLabel: 'East Asian Lunar', isMajor: true },
  { date: '2025-10-29', title: 'Double Ninth Festival (Chongyang)', description: '9th day of the 9th lunar month honoring elders and autumn hills.', calendarIds: ['chinese', 'vietnamese'], categoryLabel: 'East Asian Lunar' },

  { date: '2026-02-17', title: 'Chinese New Year · Seollal · Tết (Fire Horse)', description: 'First day of the Lunar New Year celebrated across East and Southeast Asia.', calendarIds: ['chinese', 'korean-traditional', 'vietnamese', 'vietnamese-canchi'], categoryLabel: 'East Asian Lunar', isMajor: true },
  { date: '2026-02-18', title: 'Losar · Tsagaan Sar (Tibetan & Mongolian New Year)', description: 'Tibetan Year 2153 & Mongolian White Moon New Year.', calendarIds: ['tibetan', 'mongolian-traditional'], categoryLabel: 'Tibetan & Mongolian', isMajor: true },
  { date: '2026-03-03', title: 'Lantern Festival · Daeboreum · Makha Bucha', description: 'First full moon of the lunar year celebrated with lanterns and Buddhist Dharma assemblies.', calendarIds: ['chinese', 'korean-traditional', 'vietnamese', 'thai-lunar', 'cambodian-buddhist', 'lao-buddhist'], categoryLabel: 'East & SE Asian Lunar' },
  { date: '2026-03-19', title: 'Nyepi (Balinese Saka New Year 1948)', description: 'Bali’s annual Day of Silence welcoming Saka Year 1948.', calendarIds: ['balinese-saka', 'balinese-pawukon'], categoryLabel: 'Balinese Saka', isMajor: true },
  { date: '2026-05-01', title: 'Vesak · Visakha Bucha · Saga Dawa', description: 'Thrice-blessed full moon commemorating the Buddha’s life.', calendarIds: ['thai-solar', 'thai-lunar', 'cambodian-buddhist', 'lao-buddhist', 'burmese', 'tibetan'], categoryLabel: 'Buddhist Calendar', isMajor: true },
  { date: '2026-06-16', title: 'Satu Suro (Javanese & Sundanese New Year)', description: 'Sacred eve of 1 Suro in the Javanese calendar.', calendarIds: ['javanese', 'sundanese'], categoryLabel: 'Javanese Calendar', isMajor: true },
  { date: '2026-06-19', title: 'Dragon Boat Festival (Duanwu) · Dano · Tết Đoan Ngọ', description: '5th day of the 5th lunar month.', calendarIds: ['chinese', 'korean-traditional', 'vietnamese'], categoryLabel: 'East Asian Lunar' },
  { date: '2026-07-29', title: 'Asalha Puja · Dhamma Day', description: 'Full moon of the 8th lunar month commemorating the Buddha’s first sermon.', calendarIds: ['thai-solar', 'thai-lunar', 'cambodian-buddhist', 'lao-buddhist'], categoryLabel: 'Buddhist Calendar' },
  { date: '2026-08-27', title: 'Ghost Festival (Zhongyuan / Vu Lan)', description: '15th day of the 7th lunar month honoring ancestors.', calendarIds: ['chinese', 'vietnamese'], categoryLabel: 'East Asian Lunar' },
  { date: '2026-09-25', title: 'Mid-Autumn Festival · Chuseok · Tết Trung Thu', description: 'Harvest full moon festival of mooncakes, lanterns, and family reunion.', calendarIds: ['chinese', 'korean-traditional', 'vietnamese', 'japanese-traditional'], categoryLabel: 'East Asian Lunar', isMajor: true },
  { date: '2026-10-18', title: 'Double Ninth Festival (Chongyang)', description: '9th day of the 9th lunar month.', calendarIds: ['chinese', 'vietnamese'], categoryLabel: 'East Asian Lunar' },
  { date: '2026-10-26', title: 'Thadingyut Festival of Lights', description: 'Myanmar full-moon festival illuminating homes and pagodas.', calendarIds: ['burmese'], categoryLabel: 'Burmese Calendar', isMajor: true },
  { date: '2026-11-24', title: 'Loy Krathong · Yi Peng · Tazaungdaing', description: 'Festival of floating lotus baskets and sky lanterns across Thailand and Myanmar.', calendarIds: ['thai-lunar', 'thai-solar', 'burmese', 'lao-buddhist'], categoryLabel: 'Southeast Asian Lunar', isMajor: true },

  { date: '2027-02-06', title: 'Chinese New Year · Seollal · Tết (Fire Goat)', description: 'Lunar New Year across East and Southeast Asian calendars.', calendarIds: ['chinese', 'korean-traditional', 'vietnamese', 'vietnamese-canchi'], categoryLabel: 'East Asian Lunar', isMajor: true },
  { date: '2027-02-20', title: 'Lantern Festival · Daeboreum', description: 'First full moon of the lunar year.', calendarIds: ['chinese', 'korean-traditional', 'vietnamese'], categoryLabel: 'East Asian Lunar' },
  { date: '2027-03-08', title: 'Nyepi (Balinese Saka New Year 1949)', description: 'Bali’s sacred Day of Silence.', calendarIds: ['balinese-saka', 'balinese-pawukon'], categoryLabel: 'Balinese Saka', isMajor: true },
  { date: '2027-05-20', title: 'Vesak · Visakha Bucha', description: 'Sacred full moon of the Buddhist calendar.', calendarIds: ['thai-solar', 'thai-lunar', 'cambodian-buddhist', 'lao-buddhist', 'burmese'], categoryLabel: 'Buddhist Calendar', isMajor: true },
  { date: '2027-06-09', title: 'Dragon Boat Festival (Duanwu)', description: '5th day of the 5th lunar month.', calendarIds: ['chinese', 'korean-traditional', 'vietnamese'], categoryLabel: 'East Asian Lunar' },
  { date: '2027-09-15', title: 'Mid-Autumn Festival · Chuseok', description: 'Harvest full-moon celebration.', calendarIds: ['chinese', 'korean-traditional', 'vietnamese', 'japanese-traditional'], categoryLabel: 'East Asian Lunar', isMajor: true },

  // ==================== REGIONAL INDIAN MOVABLE (2025–2027) ====================
  { date: '2025-03-30', title: 'Ugadi · Gudi Padwa · Navreh · Cheti Chand', description: 'Chaitra Shukla Pratipada New Year across Telugu, Kannada, Kashmiri, and Marathi traditions.', calendarIds: ['telugu-panchangam', 'kannada-panchanga', 'kashmiri-hindu', 'hindu-purnimanta', 'vikram-samvat', 'shaka-samvat'], categoryLabel: 'Indian New Year', isMajor: true },
  { date: '2025-04-10', title: 'Mahavir Jayanti', description: 'Birth anniversary of Lord Mahavira, 24th Jain Tirthankara.', calendarIds: ['vikram-samvat', 'gujarati-vikram', 'hindu-purnimanta'], categoryLabel: 'Indian Calendar', isMajor: true },
  { date: '2025-08-20', title: 'Paryushan Parva Begins', description: 'Eight-day Jain festival of reflection, forgiveness, and austerity.', calendarIds: ['gujarati-vikram', 'vikram-samvat'], categoryLabel: 'Indian Calendar', isMajor: true },
  { date: '2025-09-05', title: 'Thiruvonam (Onam · Kollam Era)', description: 'Kerala’s grand harvest celebration in the month of Chingam.', calendarIds: ['malayalam'], categoryLabel: 'Malayalam Calendar', isMajor: true },
  { date: '2025-10-02', title: 'Vijayadashami · Dashain (Nepal)', description: 'Major triumph festival across Hindu and Nepali Bikram Sambat calendars.', calendarIds: ['nepali-bs', 'hindu-purnimanta', 'vikram-samvat', 'bengali', 'odia-panji'], categoryLabel: 'Hindu & Nepali', isMajor: true },
  { date: '2025-10-20', title: 'Diwali · Mahavira Nirvana · Tihar', description: 'Festival of Lights and Jain New Year (Vira Nirvana Samvat).', calendarIds: ['hindu-purnimanta', 'vikram-samvat', 'gujarati-vikram', 'nepali-bs'], categoryLabel: 'Indian Calendar', isMajor: true },
  { date: '2025-11-05', title: 'Guru Nanak Gurpurab', description: 'Birth anniversary of Guru Nanak Dev Ji on Kartik Purnima.', calendarIds: ['vikram-samvat', 'indian-saka'], categoryLabel: 'Indian Calendar', isMajor: true },

  { date: '2026-02-01', title: 'Thaipusam (Tamil)', description: 'Sacred Tamil festival honoring Lord Murugan in the month of Thai.', calendarIds: ['tamil'], categoryLabel: 'Tamil Calendar', isMajor: true },
  { date: '2026-03-19', title: 'Ugadi · Gudi Padwa · Navreh · Cheiraoba', description: 'Lunisolar New Year across Telugu, Kannada, Kashmiri, and Manipuri Meitei calendars.', calendarIds: ['telugu-panchangam', 'kannada-panchanga', 'kashmiri-hindu', 'manipuri-meitei', 'hindu-purnimanta', 'vikram-samvat', 'shaka-samvat'], categoryLabel: 'Indian New Year', isMajor: true },
  { date: '2026-03-31', title: 'Mahavir Jayanti', description: 'Birth anniversary of Lord Mahavira.', calendarIds: ['vikram-samvat', 'gujarati-vikram', 'hindu-purnimanta'], categoryLabel: 'Indian Calendar', isMajor: true },
  { date: '2026-07-16', title: 'Jagannath Rath Yatra (Odia Panji & Gujarati)', description: 'Grand Chariot Festival of Puri and Ahmedabad.', calendarIds: ['odia-panji', 'gujarati-vikram', 'hindu-purnimanta'], categoryLabel: 'Odia & Hindu', isMajor: true },
  { date: '2026-08-26', title: 'Thiruvonam (Onam · Kollam Era)', description: 'Kerala’s grand harvest celebration in Chingam.', calendarIds: ['malayalam'], categoryLabel: 'Malayalam Calendar', isMajor: true },
  { date: '2026-09-08', title: 'Paryushan Parva Begins', description: 'Sacred week of spiritual contemplation and Micchami Dukkadam.', calendarIds: ['gujarati-vikram', 'vikram-samvat'], categoryLabel: 'Indian Calendar', isMajor: true },
  { date: '2026-09-15', title: 'Nuakhai (Odia Panji)', description: 'Western Odisha harvest festival welcoming the new rice crop.', calendarIds: ['odia-panji'], categoryLabel: 'Odia Panji' },
  { date: '2026-10-18', title: 'Durga Puja Maha Ashtami (Bengali & Assamese)', description: 'Pinnacle day of Durga Puja in the Bengali and Assamese calendars.', calendarIds: ['bengali', 'assamese-bhaskarabda'], categoryLabel: 'Bengali & Assamese', isMajor: true },
  { date: '2026-10-20', title: 'Vijayadashami · Dashain (Nepal)', description: 'Culmination of Navratri and Nepal’s foremost festival Dashain.', calendarIds: ['nepali-bs', 'hindu-purnimanta', 'vikram-samvat', 'bengali', 'kannada-panchanga'], categoryLabel: 'Hindu & Nepali', isMajor: true },
  { date: '2026-11-08', title: 'Diwali · Mahavira Nirvana · Tihar', description: 'Festival of Lights, Kali Puja, and New Year eve.', calendarIds: ['hindu-purnimanta', 'vikram-samvat', 'gujarati-vikram', 'nepali-bs', 'bengali'], categoryLabel: 'Indian Calendar', isMajor: true },
  { date: '2026-11-10', title: 'Bestu Varas (Gujarati VS 2083) · Ningol Chakouba', description: 'Gujarati Vikram Samvat New Year and Manipuri family celebration.', calendarIds: ['gujarati-vikram', 'manipuri-meitei'], categoryLabel: 'Gujarati & Meitei', isMajor: true },
  { date: '2026-11-15', title: 'Chhath Puja (Maithili)', description: 'Major solar worship festival across Mithila and Bihar.', calendarIds: ['maithili'], categoryLabel: 'Maithili Calendar', isMajor: true },
  { date: '2026-11-24', title: 'Guru Nanak Gurpurab · Karthigai Deepam', description: 'Prakash Parv of Guru Nanak Dev Ji and Tamil Festival of Lights.', calendarIds: ['vikram-samvat', 'indian-saka', 'tamil'], categoryLabel: 'Indian & Tamil', isMajor: true },

  { date: '2027-04-07', title: 'Ugadi · Gudi Padwa · Navreh', description: 'Chaitra Shukla Pratipada New Year.', calendarIds: ['telugu-panchangam', 'kannada-panchanga', 'kashmiri-hindu', 'hindu-purnimanta', 'vikram-samvat', 'shaka-samvat'], categoryLabel: 'Indian New Year', isMajor: true },
  { date: '2027-04-19', title: 'Mahavir Jayanti', description: 'Birth anniversary of Lord Mahavira.', calendarIds: ['vikram-samvat', 'gujarati-vikram'], categoryLabel: 'Indian Calendar', isMajor: true },
  { date: '2027-10-09', title: 'Vijayadashami · Dashain', description: 'Triumph of Dharma across Hindu and Nepali calendars.', calendarIds: ['nepali-bs', 'hindu-purnimanta', 'vikram-samvat', 'bengali'], categoryLabel: 'Hindu & Nepali', isMajor: true },
  { date: '2027-10-29', title: 'Diwali · Mahavira Nirvana', description: 'Festival of Lights and Nirvana Day.', calendarIds: ['hindu-purnimanta', 'vikram-samvat', 'gujarati-vikram', 'nepali-bs'], categoryLabel: 'Indian Calendar', isMajor: true },
  { date: '2027-11-14', title: 'Guru Nanak Gurpurab', description: 'Birth anniversary of Guru Nanak Dev Ji.', calendarIds: ['vikram-samvat', 'indian-saka'], categoryLabel: 'Indian Calendar', isMajor: true },

  // ==================== PACIFIC MATARIKI (2025–2027) ====================
  { date: '2025-06-20', title: 'Matariki (Māori New Year)', description: 'Heliacal rising of the Pleiades star cluster marking the Māori New Year in Maramataka.', calendarIds: ['maori-maramataka'], categoryLabel: 'Māori Maramataka', isMajor: true, observational: true },
  { date: '2026-07-10', title: 'Matariki (Māori New Year)', description: 'Rising of Matariki in the Pipiri lunar cycle celebrating remembrance and renewal.', calendarIds: ['maori-maramataka'], categoryLabel: 'Māori Maramataka', isMajor: true, observational: true },
  { date: '2027-06-25', title: 'Matariki (Māori New Year)', description: 'Māori New Year observance in the Maramataka lunar calendar.', calendarIds: ['maori-maramataka'], categoryLabel: 'Māori Maramataka', isMajor: true, observational: true },
];

/**
 * Fixed-date annual observances mapped directly to specific calendar systems (valid every year).
 */
const CALENDAR_FIXED_EVENTS: CalendarEventFixedRule[] = [
  // Indian Solar New Years & Regional Solar Days
  { mmdd: '01-14', title: 'Makar Sankranti · Thai Pongal · Magh Bihu', description: 'Sun’s transit into Capricorn (Makara); Tamil Thai month start and Assamese harvest festival.', calendarIds: ['tamil', 'assamese-bhaskarabda', 'gujarati-vikram', 'hindu-purnimanta', 'telugu-panchangam', 'kannada-panchanga', 'maithili'], categoryLabel: 'Indian Solar', isMajor: true },
  { mmdd: '03-14', title: 'Nanakshahi New Year (1 Chet)', description: 'First day of the month of Chet inaugurating the Nanakshahi solar year.', calendarIds: ['indian-saka', 'vikram-samvat'], categoryLabel: 'Indian Solar', isMajor: true },
  { mmdd: '03-22', title: '1 Chaitra · Indian National Saka New Year', description: 'Official New Year of India’s National Civil Saka Calendar (21 Mar in leap years).', calendarIds: ['indian-saka', 'shaka-samvat'], categoryLabel: 'Indian Saka', isMajor: true },
  { mmdd: '04-14', title: 'Puthandu · Vishu · Pana Sankranti · Vaisakhi · Bisu · Nepali New Year', description: 'Mesha Sankranti Solar New Year celebrated across Tamil, Malayalam, Odia, Tulu, Maithili, and Nepali calendars.', calendarIds: ['tamil', 'malayalam', 'odia-panji', 'tulu', 'indian-saka', 'maithili', 'nepali-bs', 'assamese-bhaskarabda'], categoryLabel: 'Solar New Year', isMajor: true },
  { mmdd: '04-15', title: 'Poila Boishakh (Bengali New Year · 1 Boishakh)', description: 'First day of the Bengali Bangabda calendar celebrated with cultural processions and sweets.', calendarIds: ['bengali', 'assamese-bhaskarabda'], categoryLabel: 'Bengali Calendar', isMajor: true },
  { mmdd: '08-17', title: 'Chingam 1 (Malayalam Kollam Era New Year)', description: 'First day of Chingam inaugurating the Malayalam Kollam Era year.', calendarIds: ['malayalam'], categoryLabel: 'Malayalam Calendar', isMajor: true },

  // Persian, Zoroastrian, Baháʼí & Central Asian
  { mmdd: '03-20', title: 'Nowruz · Baháʼí Naw-Rúz · Fasli New Year', description: 'Vernal Equinox New Year (1 Farvardin SH / 1 Bahá Badíʿ / 1 Fravardin Fasli).', calendarIds: ['solar-hijri', 'bahai', 'zoroastrian', 'fasli', 'kurdish', 'azerbaijani-traditional', 'turkmen-traditional', 'uyghur', 'old-turkic', 'ancient-persian'], categoryLabel: 'Equinox New Year', isMajor: true },
  { mmdd: '03-21', title: 'Newroz (Kurdish & Central Asian New Year)', description: 'Traditional spring equinox festival of renewal across Kurdish and Central Asian calendars.', calendarIds: ['kurdish', 'sogdian', 'khwarazmian', 'azerbaijani-traditional', 'turkmen-traditional'], categoryLabel: 'Central Asian', isMajor: true },
  { mmdd: '04-02', title: 'Sizdah Be-dar (13 Farvardin)', description: 'Iranian Nature Day concluding the 13-day Nowruz festival.', calendarIds: ['solar-hijri'], categoryLabel: 'Persian Solar Hijri' },
  { mmdd: '04-21', title: 'First Day of Ridván (Baháʼí)', description: 'Holiest Baháʼí festival commemorating Baháʼu’lláh’s declaration in Baghdad.', calendarIds: ['bahai'], categoryLabel: 'Baháʼí Calendar', isMajor: true },
  { mmdd: '05-24', title: 'Declaration of the Báb (Baháʼí)', description: 'Commemoration of the Báb’s announcement of his mission in Shiraz.', calendarIds: ['bahai'], categoryLabel: 'Baháʼí Calendar' },
  { mmdd: '07-16', title: 'Qadimi Navroz (1 Fravardin Qadimi)', description: 'Zoroastrian Qadimi New Year observed by traditional Iranian Parsi communities.', calendarIds: ['qadimi'], categoryLabel: 'Qadimi Calendar', isMajor: true },
  { mmdd: '08-15', title: 'Parsi Navroz · Shahanshahi New Year', description: 'First day of Fravardin in the Indian Parsi Shahanshahi and Yazdegerdi calendars.', calendarIds: ['shahanshahi', 'yazdegerdi', 'zoroastrian'], categoryLabel: 'Parsi Zoroastrian', isMajor: true },
  { mmdd: '10-02', title: 'Mehregan (Zoroastrian Autumn Festival)', description: 'Ancient Persian festival of friendship, harvest, and gratitude.', calendarIds: ['zoroastrian', 'fasli', 'solar-hijri', 'ancient-persian'], categoryLabel: 'Zoroastrian & Persian' },
  { mmdd: '12-21', title: 'Shab-e Yalda (Winter Solstice Night)', description: 'Longest night of the year celebrated with poetry, pomegranates, and family gatherings.', calendarIds: ['solar-hijri', 'zoroastrian', 'kurdish', 'azerbaijani-traditional'], categoryLabel: 'Persian & Regional', isMajor: true },

  // East & Southeast Asian Fixed Solar Festivals
  { mmdd: '01-01', title: 'Shōgatsu · Hatsumōde (Japanese New Year)', description: 'First shrine visit and New Year celebration in the Japanese Gengō and traditional calendars.', calendarIds: ['japanese', 'japanese-traditional'], categoryLabel: 'Japanese Calendar', isMajor: true },
  { mmdd: '02-03', title: 'Setsubun (Seasonal Division)', description: 'Traditional Japanese spring-eve observance of mamemaki bean throwing.', calendarIds: ['japanese-traditional'], categoryLabel: 'Japanese Traditional' },
  { mmdd: '03-03', title: 'Hinamatsuri (Doll Festival)', description: 'Traditional Japanese Girls’ Day celebration.', calendarIds: ['japanese', 'japanese-traditional'], categoryLabel: 'Japanese Calendar' },
  { mmdd: '04-04', title: 'Qingming Festival (Tomb-Sweeping Day)', description: 'Solar term honoring ancestors and welcoming spring across Sinosphere calendars.', calendarIds: ['chinese', 'vietnamese', 'korean-traditional', 'minguo'], categoryLabel: 'Solar Term', isMajor: true },
  { mmdd: '04-13', title: 'Songkran · Thingyan · Pi Mai · Chaul Chnam Thmey · Dai Water Festival', description: 'Traditional Southeast Asian Solar New Year celebrated with water blessings.', calendarIds: ['thai-solar', 'burmese', 'cambodian-buddhist', 'lao-buddhist', 'dai'], categoryLabel: 'SE Asian New Year', isMajor: true },
  { mmdd: '07-07', title: 'Tanabata (Star Festival)', description: 'Japanese festival celebrating the meeting of Vega and Altair across the Milky Way.', calendarIds: ['japanese', 'japanese-traditional'], categoryLabel: 'Japanese Calendar' },
  { mmdd: '08-15', title: 'Obon Peak (Ancestral Remembrance)', description: 'Japanese traditional observance honoring ancestral spirits.', calendarIds: ['japanese-traditional', 'japanese'], categoryLabel: 'Japanese Traditional' },
  { mmdd: '10-03', title: 'Gaecheonjeol (Korean National Foundation Day)', description: 'Commemorating the founding of Gojoseon by Dangun (Dangi Era origin).', calendarIds: ['korean'], categoryLabel: 'Korean Dangi', isMajor: true },
  { mmdd: '10-10', title: 'Double Ten Day (Minguo National Day)', description: '10th day of the 10th month in the Republic of China Minguo calendar.', calendarIds: ['minguo'], categoryLabel: 'Minguo Calendar', isMajor: true },
  { mmdd: '12-21', title: 'Dongzhi (Winter Solstice Festival)', description: 'Major East Asian solar term celebrating family unity and returning light.', calendarIds: ['chinese', 'japanese-traditional', 'korean-traditional', 'vietnamese'], categoryLabel: 'Solar Term' },

  // African Calendars
  { mmdd: '01-07', title: 'Genna · Coptic Christmas (29 Tahsas / Koiak)', description: 'Christmas celebration in the Ethiopian and Coptic calendars.', calendarIds: ['ethiopian', 'coptic', 'orthodox-easter', 'syriac', 'ethiopic-orthodox'], categoryLabel: 'Ethiopian & Coptic', isMajor: true },
  { mmdd: '01-12', title: 'Yennayer (Amazigh / Berber New Year)', description: 'First day of the Amazigh agricultural year celebrated across North Africa.', calendarIds: ['berber-amazigh'], categoryLabel: 'Berber Amazigh', isMajor: true },
  { mmdd: '01-19', title: 'Timkat (Ethiopian Epiphany)', description: 'Vibrant three-day Ethiopian Orthodox celebration of the Baptism of Christ.', calendarIds: ['ethiopian', 'ethiopic-orthodox'], categoryLabel: 'Ethiopian Calendar', isMajor: true },
  { mmdd: '07-19', title: 'Wepet Renpet (Ancient Egyptian New Year · Sothic Rising)', description: 'Heliacal rising of Sirius marking the Nile inundation and Ancient Egyptian civil year.', calendarIds: ['ancient-egyptian-civil', 'ancient-egyptian-lunar', 'alexandrian'], categoryLabel: 'Ancient Egyptian', isMajor: true },
  { mmdd: '07-20', title: 'Dabshid (Somali Solar New Year)', description: 'Traditional Somali fire-lighting and solar calendar renewal festival.', calendarIds: ['somali'], categoryLabel: 'Somali Calendar', isMajor: true },
  { mmdd: '07-23', title: 'Mwaka Kogwa (Swahili New Year)', description: 'Traditional Swahili Nairuzi solar New Year celebrated in Zanzibar and coastal East Africa.', calendarIds: ['swahili-traditional'], categoryLabel: 'Swahili Calendar', isMajor: true },
  { mmdd: '09-11', title: 'Enkutatash · Nayrouz (Ethiopian & Coptic New Year)', description: '1 Meskerem / 1 Thout inaugurating the Ethiopian and Coptic years (Sept 12 before leap years).', calendarIds: ['ethiopian', 'coptic', 'ethiopic-orthodox'], categoryLabel: 'Ethiopian & Coptic', isMajor: true },
  { mmdd: '09-27', title: 'Meskel (Finding of the True Cross)', description: 'Ethiopian Demera bonfire festival on 17 Meskerem.', calendarIds: ['ethiopian', 'ethiopic-orthodox'], categoryLabel: 'Ethiopian Calendar', isMajor: true },
  { mmdd: '09-30', title: 'Irreechaa (Oromo Thanksgiving Festival)', description: 'Oromo seasonal celebration of gratitude at the close of the rainy season.', calendarIds: ['oromo'], categoryLabel: 'Oromo Calendar', isMajor: true },
  { mmdd: '08-15', title: 'Iri Ji (Igbo New Yam Festival)', description: 'Traditional harvest celebration marking the start of the Igbo agricultural cycle.', calendarIds: ['igbo'], categoryLabel: 'Igbo Calendar', isMajor: true },
  { mmdd: '06-03', title: 'Odun Ifá / Yoruba New Year Season', description: 'Traditional Yoruba calendar renewal celebrated in early June.', calendarIds: ['yoruba'], categoryLabel: 'Yoruba Calendar', isMajor: true },

  // Western, European, Historical & Special
  { mmdd: '01-01', title: 'Gregorian · Holocene · Human Era New Year', description: 'First day of the civil Gregorian year and +10,000 Human Era reckoning.', calendarIds: ['gregorian', 'holocene', 'human-era', 'anno-domini', 'new-style-english', 'world-calendar', 'international-fixed', 'positivist', 'hanke-henry', 'symmetry454'], categoryLabel: 'Civil New Year', isMajor: true },
  { mmdd: '01-14', title: 'Julian Old New Year (1 January Old Style)', description: 'New Year’s Day in the Julian and Russian Old Style calendars (13-day offset).', calendarIds: ['julian', 'roman-julian', 'old-style-english', 'russian-old-style'], categoryLabel: 'Julian Calendar', isMajor: true },
  { mmdd: '02-01', title: 'Imbolc (Celtic Cross-Quarter)', description: 'Gaelic and Celtic seasonal threshold between Winter Solstice and Spring Equinox.', calendarIds: ['celtic-coligny', 'gallic'], categoryLabel: 'Celtic Calendar' },
  { mmdd: '03-01', title: 'Kalends of Martius (Roman & Venetian New Year)', description: 'Original New Year of the early Roman Republican and historic Venetian calendars.', calendarIds: ['roman-republican', 'republican-roman', 'venetian'], categoryLabel: 'Roman & Venetian' },
  { mmdd: '03-25', title: 'Lady Day (Old Style English & Florentine New Year)', description: 'Historical New Year’s Day in England (until 1752) and medieval Florence.', calendarIds: ['old-style-english', 'florentine'], categoryLabel: 'Historical European' },
  { mmdd: '04-21', title: 'Natale di Roma (Ab Urbe Condita Epoch)', description: 'Traditional founding of Rome (753 BCE), epoch of the Ab Urbe Condita calendar.', calendarIds: ['ab-urbe-condita', 'roman-republican', 'roman-julian'], categoryLabel: 'Roman Era', isMajor: true },
  { mmdd: '05-01', title: 'Beltane (Celtic Summer Threshold)', description: 'Celtic fire festival marking the beginning of the bright half of the year.', calendarIds: ['celtic-coligny', 'gallic'], categoryLabel: 'Celtic Calendar' },
  { mmdd: '08-01', title: 'Lughnasadh (Celtic Harvest)', description: 'Celtic first-harvest festival midway between solstice and equinox.', calendarIds: ['celtic-coligny', 'gallic'], categoryLabel: 'Celtic Calendar' },
  { mmdd: '08-11', title: 'Navasard 1 (Ancient Armenian New Year)', description: 'Traditional Armenian New Year celebrating Hayk’s historic victory.', calendarIds: ['armenian', 'armenian-apostolic'], categoryLabel: 'Armenian Calendar', isMajor: true },
  { mmdd: '09-01', title: 'Byzantine Indiction New Year (1 September)', description: 'Ecclesiastical and civil New Year of the Byzantine Empire and Creation Era.', calendarIds: ['byzantine', 'byzantine-creation', 'byzantine-liturgical'], categoryLabel: 'Byzantine Calendar', isMajor: true },
  { mmdd: '09-22', title: '1 Vendémiaire (French Republican New Year)', description: 'Autumnal Equinox New Year of the French Republican / Revolutionary calendar.', calendarIds: ['french-republican', 'french-revolutionary'], categoryLabel: 'French Republican', isMajor: true },
  { mmdd: '10-31', title: 'Samhain (Celtic New Year Threshold)', description: 'Ancient Celtic festival marking the end of harvest and start of the dark winter half.', calendarIds: ['celtic-coligny', 'gallic'], categoryLabel: 'Celtic Calendar', isMajor: true },
  { mmdd: '12-17', title: 'Saturnalia Begins (Ancient Roman Festival)', description: 'Celebrated mid-December festival in the Roman Republican and Julian calendars.', calendarIds: ['roman-republican', 'roman-julian', 'republican-roman'], categoryLabel: 'Roman Calendar' },

  // Mesopotamian & Near Eastern
  { mmdd: '04-01', title: 'Akitu · Kha b-Nisan (Assyrian & Babylonian New Year)', description: 'Ancient Mesopotamian spring equinox barley-harvest New Year celebrated in Nisan.', calendarIds: ['assyrian', 'babylonian', 'neo-babylonian', 'sumerian', 'akkadian'], categoryLabel: 'Mesopotamian New Year', isMajor: true },
  { mmdd: '10-01', title: 'Seleucid Era Epoch (1 Dios / Tishrei)', description: 'Historical autumn epoch of the Seleucid Macedonian & Babylonian reckoning.', calendarIds: ['seleucid', 'seleucid-era', 'macedonian', 'parthian', 'nabataean'], categoryLabel: 'Near Eastern Historical' },

  // Indigenous & Mesoamerican
  { mmdd: '06-21', title: 'Inti Raymi · We Tripantu (Andean & Mapuche Solstice)', description: 'Southern Hemisphere Winter Solstice Sun Festival of the Inca and Mapuche New Year.', calendarIds: ['inca', 'andean-agricultural', 'mapuche'], categoryLabel: 'Indigenous Solstice', isMajor: true },
  { mmdd: '12-21', title: 'Kapak Raymi (Inca Great Solstice Festival)', description: 'December solstice ceremony in the Inca & Andean agricultural calendar.', calendarIds: ['inca', 'andean-agricultural'], categoryLabel: 'Inca Calendar' },
  { mmdd: '07-26', title: '0 Pop · Maya Haab’ Classical New Year Correlation', description: 'Traditional correlation date for the start of the 365-day Maya Haab’ solar cycle.', calendarIds: ['maya-haab', 'maya-tzolkin', 'maya-long-count'], categoryLabel: 'Maya Calendar', isMajor: true },
  { mmdd: '03-12', title: 'Aztec Xiuhpohualli New Year (1 Atlcahualo)', description: 'Traditional opening of the 18-veintena Aztec solar year.', calendarIds: ['aztec-xiuhpohualli', 'aztec-calendar-round', 'aztec-tonalpohualli'], categoryLabel: 'Aztec Calendar', isMajor: true },

  // Pacific & Oceanian
  { mmdd: '10-20', title: 'Makahiki Season Begins (Hawaiian Lunar)', description: 'Ancient four-month Hawaiian harvest and peace season honoring Lono.', calendarIds: ['hawaiian-lunar'], categoryLabel: 'Hawaiian Lunar', isMajor: true },
  { mmdd: '11-01', title: 'Palolo Rising Season (Samoan & Tongan)', description: 'Traditional Pacific reef-worm lunar marker initiating seasonal abundance.', calendarIds: ['samoan-traditional', 'tongan-traditional', 'fijian-traditional'], categoryLabel: 'Pacific Calendar' },

  // Christian Liturgical Fixed Feasts
  { mmdd: '01-06', title: 'Epiphany (Liturgical)', description: 'Feast of the Epiphany concluding the Twelve Days of Christmas.', calendarIds: ['christian-liturgical', 'western-easter', 'gregorian-liturgical'], categoryLabel: 'Liturgical Calendar' },
  { mmdd: '08-15', title: 'Assumption of Mary / Dormition', description: 'Major liturgical solemnity in Catholic and Orthodox traditions.', calendarIds: ['christian-liturgical', 'gregorian-liturgical', 'byzantine-liturgical'], categoryLabel: 'Liturgical Calendar' },
  { mmdd: '11-01', title: 'All Saints’ Day (Liturgical)', description: 'Solemnity honoring all saints across Western Christian calendars.', calendarIds: ['christian-liturgical', 'western-easter', 'gregorian-liturgical'], categoryLabel: 'Liturgical Calendar' },
  { mmdd: '12-25', title: 'Christmas Day (Nativity · Liturgical)', description: 'Feast of the Nativity in Western & Revised Julian liturgical calendars.', calendarIds: ['christian-liturgical', 'western-easter', 'gregorian-liturgical', 'revised-julian'], categoryLabel: 'Liturgical Calendar', isMajor: true },

  // Discordian Holy Days
  { mmdd: '01-05', title: 'Mungday (5 Chaos · Discordian)', description: 'Apostle Holyday in the Discordian calendar.', calendarIds: ['discordian'], categoryLabel: 'Discordian Calendar' },
  { mmdd: '03-19', title: 'Mojoday (5 Discord · Discordian)', description: 'Apostle Holyday in the Discordian calendar.', calendarIds: ['discordian'], categoryLabel: 'Discordian Calendar' },
  { mmdd: '05-31', title: 'Syaday (5 Confusion · Discordian)', description: 'Apostle Holyday in the Discordian calendar.', calendarIds: ['discordian'], categoryLabel: 'Discordian Calendar' },
  { mmdd: '08-12', title: 'Zaraday (5 Bureaucracy · Discordian)', description: 'Apostle Holyday in the Discordian calendar.', calendarIds: ['discordian'], categoryLabel: 'Discordian Calendar' },
  { mmdd: '10-24', title: 'Maladay (5 Aftermath · Discordian)', description: 'Apostle Holyday in the Discordian calendar.', calendarIds: ['discordian'], categoryLabel: 'Discordian Calendar' },
  { mmdd: '02-29', title: 'St. Tib’s Day (Discordian Leap Day)', description: 'Intercalary day outside the Discordian week occurring on leap years.', calendarIds: ['discordian'], categoryLabel: 'Discordian Calendar', isMajor: true },
];

/**
 * Computes exact Gregorian Easter Sunday (Anonymous Gregorian / Meeus algorithm)
 * to generate accurate movable Christian Liturgical events for ANY year.
 */
function getGregorianEasterDate(year: number): Date {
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

/**
 * Computes Eastern Orthodox Easter on the Gregorian calendar (Meeus Julian algorithm + offset).
 */
function getOrthodoxEasterDate(year: number): Date {
  const a = year % 4;
  const b = year % 7;
  const c = year % 19;
  const d = (19 * c + 15) % 30;
  const e = (2 * a + 4 * b - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31);
  const day = ((d + e + 114) % 31) + 1;
  // Convert Julian date to Gregorian (13 days for 1900–2099)
  const julianAsGreg = new Date(year, month - 1, day);
  julianAsGreg.setDate(julianAsGreg.getDate() + 13);
  return julianAsGreg;
}

function addDaysLocal(base: Date, delta: number): string {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + delta);
  return formatDateKey(d);
}

const datedEventsByDate = new Map<string, CalendarEventDatedRule[]>();
for (const ev of CALENDAR_DATED_EVENTS) {
  const arr = datedEventsByDate.get(ev.date) || [];
  arr.push(ev);
  datedEventsByDate.set(ev.date, arr);
}

const fixedEventsByMmDd = new Map<string, CalendarEventFixedRule[]>();
for (const ev of CALENDAR_FIXED_EVENTS) {
  const arr = fixedEventsByMmDd.get(ev.mmdd) || [];
  arr.push(ev);
  fixedEventsByMmDd.set(ev.mmdd, arr);
}

/**
 * Returns authentic calendar-specific events for a given date filtered to the currently enabled world calendars.
 * Also dynamically computes movable liturgical feasts, Balinese Pawukon cycles (Galungan/Kuningan),
 * Akan Akwasidae 42-day cycle, and ISO Week boundary milestones.
 */
export function getWorldCalendarEventsForDate(
  date: Date,
  enabledWorldCalendars: WorldCalendarSystemId[]
): FestivalItem[] {
  if (!enabledWorldCalendars || enabledWorldCalendars.length === 0) return [];

  const enabledSet = new Set(enabledWorldCalendars);
  const dateKey = formatDateKey(date);
  const mmdd = dateKey.slice(5);
  const year = date.getFullYear();
  const results: FestivalItem[] = [];
  const seenTitles = new Set<string>();

  const pushUnique = (item: FestivalItem) => {
    const key = item.title.toLowerCase();
    if (seenTitles.has(key)) return;
    seenTitles.add(key);
    results.push(item);
  };

  // 1. Dated movable events
  const dated = datedEventsByDate.get(dateKey);
  if (dated) {
    for (const rule of dated) {
      const matchedId = rule.calendarIds.find((id) => enabledSet.has(id));
      if (!matchedId) continue;
      pushUnique({
        id: `wce-d-${dateKey}-${matchedId}-${rule.title.slice(0, 12).replace(/\W+/g, '').toLowerCase()}`,
        date: dateKey,
        title: rule.title,
        layerId: 'world-observances',
        categoryLabel: rule.categoryLabel,
        description: rule.description,
        region: rule.region,
        isMajor: rule.isMajor,
        calendarSystemId: matchedId,
        observational: rule.observational,
      });
    }
  }

  // 2. Fixed annual events for enabled calendars
  const fixed = fixedEventsByMmDd.get(mmdd);
  if (fixed) {
    for (const rule of fixed) {
      const matchedId = rule.calendarIds.find((id) => enabledSet.has(id));
      if (!matchedId) continue;
      pushUnique({
        id: `wce-f-${dateKey}-${matchedId}-${rule.title.slice(0, 12).replace(/\W+/g, '').toLowerCase()}`,
        date: dateKey,
        title: rule.title,
        layerId: 'world-observances',
        categoryLabel: rule.categoryLabel,
        description: rule.description,
        region: rule.region,
        isMajor: rule.isMajor,
        calendarSystemId: matchedId,
        observational: rule.observational,
      });
    }
  }

  // 3. Algorithmic Western Christian Liturgical Movable Feasts
  const westernLiturgical: WorldCalendarSystemId[] = [
    'christian-liturgical',
    'western-easter',
    'gregorian-liturgical',
  ];
  const matchedWesternLit = westernLiturgical.find((id) => enabledSet.has(id));
  if (matchedWesternLit) {
    const easter = getGregorianEasterDate(year);
    const movable: Array<{ offset: number; title: string; desc: string; major?: boolean }> = [
      { offset: -46, title: 'Ash Wednesday (Lent Begins)', desc: 'Opening day of the 40-day Lenten season.', major: true },
      { offset: -7, title: 'Palm Sunday', desc: 'Beginning of Holy Week.' },
      { offset: -2, title: 'Good Friday', desc: 'Solemn commemoration of the Crucifixion.', major: true },
      { offset: 0, title: 'Easter Sunday (Resurrection)', desc: 'Central feast of the Christian liturgical year.', major: true },
      { offset: 39, title: 'Ascension Day', desc: '40th day of the Easter season.' },
      { offset: 49, title: 'Pentecost Sunday', desc: '50th day after Easter concluding Eastertide.', major: true },
    ];
    for (const m of movable) {
      if (addDaysLocal(easter, m.offset) === dateKey) {
        pushUnique({
          id: `wce-lit-${dateKey}-${m.offset}`,
          date: dateKey,
          title: m.title,
          layerId: 'world-observances',
          categoryLabel: 'Liturgical Calendar',
          description: m.desc,
          isMajor: m.major,
          calendarSystemId: matchedWesternLit,
        });
      }
    }
  }

  // 4. Algorithmic Eastern Orthodox Easter (Pascha)
  const orthodoxSystems: WorldCalendarSystemId[] = [
    'orthodox-easter',
    'byzantine-liturgical',
    'alexandrian-easter',
    'syriac',
    'coptic',
    'ethiopic-orthodox',
  ];
  const matchedOrthodox = orthodoxSystems.find((id) => enabledSet.has(id));
  if (matchedOrthodox) {
    const pascha = getOrthodoxEasterDate(year);
    if (formatDateKey(pascha) === dateKey) {
      pushUnique({
        id: `wce-orth-pascha-${dateKey}`,
        date: dateKey,
        title: 'Orthodox Easter (Pascha)',
        layerId: 'world-observances',
        categoryLabel: 'Eastern Orthodox',
        description: 'Feast of the Resurrection calculated on the Julian Paschalion.',
        isMajor: true,
        calendarSystemId: matchedOrthodox,
      });
    }
  }

  // 5. Algorithmic Balinese Pawukon 210-Day Cycle (Galungan & Kuningan)
  if (enabledSet.has('balinese-pawukon')) {
    const val = convertToWorldCalendar(date, 'balinese-pawukon', false);
    if (val.formatted.includes('Dungulan') && date.getDay() === 3) {
      pushUnique({
        id: `wce-bali-galungan-${dateKey}`,
        date: dateKey,
        title: 'Galungan (Balinese Pawukon)',
        layerId: 'world-observances',
        categoryLabel: 'Balinese Pawukon',
        description: 'Major 210-day Pawukon festival celebrating the triumph of Dharma (Buda Kliwon Dungulan).',
        isMajor: true,
        calendarSystemId: 'balinese-pawukon',
      });
    } else if (val.formatted.includes('Kuningan') && date.getDay() === 6) {
      pushUnique({
        id: `wce-bali-kuningan-${dateKey}`,
        date: dateKey,
        title: 'Kuningan (Balinese Pawukon)',
        layerId: 'world-observances',
        categoryLabel: 'Balinese Pawukon',
        description: 'Closing celebration of the ten-day Galungan cycle in the Balinese Pawukon calendar.',
        isMajor: true,
        calendarSystemId: 'balinese-pawukon',
      });
    }
  }

  // 6. Algorithmic Akan 42-Day Adae Cycle (Akwasidae)
  if (enabledSet.has('akan') || enabledSet.has('akan-akanaba')) {
    const ref = Date.UTC(2025, 0, 12); // Verified Akwasidae Sunday
    const cur = Date.UTC(year, date.getMonth(), date.getDate());
    const diffDays = Math.round((cur - ref) / 86400000);
    if (((diffDays % 42) + 42) % 42 === 0) {
      pushUnique({
        id: `wce-akan-akwasidae-${dateKey}`,
        date: dateKey,
        title: 'Akwasidae Festival (Akan 42-Day Cycle)',
        layerId: 'world-observances',
        categoryLabel: 'Akan Calendar',
        description: 'Sacred Sunday celebration occurring every 42 days in the Akan Adae calendar.',
        isMajor: true,
        calendarSystemId: enabledSet.has('akan') ? 'akan' : 'akan-akanaba',
      });
    }
  }

  return results;
}

/**
 * Returns ALL curated & algorithmic world calendar events across an entire year
 * for the public Holiday Finder tool & search.
 */
export function getAllWorldCalendarEventsForYear(year: number): FestivalItem[] {
  const allIds = WORLD_CALENDAR_SYSTEMS.map((s) => s.id);
  const all: FestivalItem[] = [];
  const start = new Date(year, 0, 1);
  const end = new Date(year, 11, 31);
  const cur = new Date(start);
  while (cur <= end) {
    all.push(...getWorldCalendarEventsForDate(cur, allIds));
    cur.setDate(cur.getDate() + 1);
  }
  return all;
}
