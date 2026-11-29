export type ToolCategoryId =
  | 'date-calendar'
  | 'time-scheduling'
  | 'astronomy-solar'
  | 'holidays-observances'
  | 'advanced-utilities';

export type ToolSlug =
  | 'date-calculator'
  | 'date-converter'
  | 'week-number'
  | 'day-of-year'
  | 'age-calculator'
  | 'leap-year'
  | 'working-days'
  | 'fiscal-year'
  | 'countdown'
  | 'time-zone-converter'
  | 'meeting-planner'
  | 'recurrence-generator'
  | 'moon-phase'
  | 'sunrise-sunset'
  | 'holiday-finder';

export interface ToolFaqItem {
  question: string;
  answer: string;
}

export interface ToolDefinition {
  slug: ToolSlug;
  route: `/tools/${ToolSlug}`;
  name: string;
  shortName: string;
  description: string;
  longDescription: string;
  category: ToolCategoryId;
  categoryLabel: string;
  iconName:
    | 'Calculator'
    | 'Globe'
    | 'Hash'
    | 'CalendarRange'
    | 'Cake'
    | 'CalendarCheck'
    | 'Briefcase'
    | 'Landmark'
    | 'Timer'
    | 'Clock'
    | 'Users'
    | 'Repeat'
    | 'Moon'
    | 'Sunrise'
    | 'Flag';
  popular?: boolean;
  featuredOnHomepage?: boolean;
  keywords: string[];
  seoTitle: string;
  seoDescription: string;
  howItWorks: string[];
  additionalInfo: string;
  relatedSlugs: ToolSlug[];
  faqs: ToolFaqItem[];
}

export const TOOL_CATEGORIES: Array<{
  id: ToolCategoryId;
  label: string;
  shortLabel: string;
  description: string;
}> = [
  {
    id: 'date-calendar',
    label: 'Date & Calendar',
    shortLabel: 'Date & Calendar',
    description: 'Date math, calendar conversions, week numbers, leap years, working days, and fiscal quarters.',
  },
  {
    id: 'time-scheduling',
    label: 'Time & Scheduling',
    shortLabel: 'Time & Scheduling',
    description: 'Countdowns, IANA time zone conversions, global meeting planners, and RFC 5545 recurrence rules.',
  },
  {
    id: 'astronomy-solar',
    label: 'Astronomy & Solar',
    shortLabel: 'Astronomy & Solar',
    description: 'Lunar phases, illumination calendars, solar twilight, golden hour, and sunrise/sunset times.',
  },
  {
    id: 'holidays-observances',
    label: 'Holidays & Observances',
    shortLabel: 'Holidays & Observances',
    description: 'Search public holidays, cultural festivals, and religious observances linked to world calendar systems.',
  },
  {
    id: 'advanced-utilities',
    label: 'Advanced Calendar Utilities',
    shortLabel: 'Advanced Utilities',
    description: 'Extensible platform architecture for specialized Julian, ISO, timestamp, and comparison utilities.',
  },
];

export const TOOLS_CATALOG: ToolDefinition[] = [
  {
    slug: 'date-calculator',
    route: '/tools/date-calculator',
    name: 'Date Calculator',
    shortName: 'Date Calculator',
    description: 'Calculate exact days between two dates or add and subtract days, weeks, months, and years.',
    longDescription: 'Measure exact spans between dates with weekday and weekend breakdowns, or project forward and backward by any combination of years, months, weeks, and days.',
    category: 'date-calendar',
    categoryLabel: 'Date & Calendar',
    iconName: 'Calculator',
    popular: true,
    featuredOnHomepage: true,
    keywords: ['days between dates', 'add days', 'subtract days', 'duration', 'weekdays', 'weekends'],
    seoTitle: 'Date Calculator – Days Between Dates & Add/Subtract | Calander.Q',
    seoDescription: 'Calculate exact days, weeks, months, years, weekdays, and weekends between two dates or add and subtract time accurately with Calander.Q.',
    howItWorks: [
      'Choose Difference Mode to measure the exact span between any start and end date, optionally including the end date in the total day count.',
      'Choose Add / Subtract Mode to shift a base date forward or backward by years, months, weeks, and days with leap-year and month-end clamping.',
      'Calendar breakdowns compute exact calendar years, months, and remaining days alongside total weekdays and weekend days.',
    ],
    additionalInfo: 'Month additions automatically clamp to valid month boundaries (for example, January 31 plus 1 month resolves cleanly to February 28 or February 29 in a leap year) rather than overflowing into March.',
    relatedSlugs: ['working-days', 'age-calculator', 'day-of-year', 'week-number'],
    faqs: [
      {
        question: 'What does "Include end date" do?',
        answer: 'By default, subtracting March 1 from March 5 yields 4 days. Checking "Include end date" counts both boundary days inclusive, returning 5 days (commonly used for hotel stays, sprints, or leave counts).',
      },
      {
        question: 'How are leap years handled?',
        answer: 'All spans and date arithmetic use exact proleptic Gregorian calendar rules, automatically accounting for February 29 in every leap year.',
      },
    ],
  },
  {
    slug: 'date-converter',
    route: '/tools/date-converter',
    name: 'World Date Converter',
    shortName: 'Date Converter',
    description: 'Convert dates across 163 global, cultural, religious, and historical calendar systems.',
    longDescription: 'Instantly convert any Gregorian date into Hindu Panchang, Islamic Hijri, Hebrew, Chinese, Persian Solar Hijri, Ethiopian, Julian, Indian Saka, and 155+ more calendar systems using the Calander.Q engine.',
    category: 'date-calendar',
    categoryLabel: 'Date & Calendar',
    iconName: 'Globe',
    popular: true,
    featuredOnHomepage: true,
    keywords: ['hijri', 'hebrew', 'hindu panchang', 'vikram samvat', 'chinese', 'persian', 'julian', 'saka', 'ethiopian'],
    seoTitle: 'World Date Converter – 163 Calendar Systems | Calander.Q',
    seoDescription: 'Convert dates between Gregorian, Hindu Panchang, Islamic Hijri, Hebrew, Chinese, Persian, Ethiopian, Julian, and Saka calendars with Calander.Q.',
    howItWorks: [
      'Enter a Gregorian date or switch to Reverse Lookup to locate a Gregorian date from a non-Gregorian year and date string.',
      'Pick any target calendar system across 11 cultural, religious, and historical categories or compare multiple calendars simultaneously.',
      'Every conversion runs directly on the shared Calander.Q calendrical engine and flags observational or regional reckoning notes.',
    ],
    additionalInfo: 'Observational lunar calendars (such as regional Islamic moon sighting or local Panchang sunrise conventions) can vary by ±1 day depending on geographic longitude and local religious authorities.',
    relatedSlugs: ['holiday-finder', 'leap-year', 'moon-phase', 'date-calculator'],
    faqs: [
      {
        question: 'Why might an Islamic or Hindu date differ by one day in my city?',
        answer: 'Astronomical tabular conversions follow standard reference longitudes and sunset/sunrise transitions. Local moon-sighting committees or sunrise-based tithi rules can occasionally shift a date by one day.',
      },
      {
        question: 'Does reverse conversion work for non-Gregorian calendars?',
        answer: 'Yes. Select any supported calendar system, enter the target year and month/day or date phrase, and the reverse solver searches the underlying calendar engine to find the exact matching Gregorian date.',
      },
    ],
  },
  {
    slug: 'week-number',
    route: '/tools/week-number',
    name: 'Week Number Calculator',
    shortName: 'Week Number',
    description: 'Find ISO 8601 week numbers, ISO week-years, and custom week-start ranges for any date.',
    longDescription: 'Inspect the ISO 8601 week number, ISO week-year, week start and end dates, and configurable Sunday, Monday, or Saturday week conventions.',
    category: 'date-calendar',
    categoryLabel: 'Date & Calendar',
    iconName: 'Hash',
    keywords: ['iso week', 'week of year', 'week number', 'iso 8601', 'monday start'],
    seoTitle: 'Week Number Calculator – ISO 8601 & Custom Weeks | Calander.Q',
    seoDescription: 'Check the ISO 8601 week number, ISO week-year, weekday number, and start/end dates for any date with configurable week conventions.',
    howItWorks: [
      'Under ISO 8601, weeks always start on Monday and Week 1 is the first week containing a Thursday (or equivalently, January 4).',
      'Choose Monday (ISO), Sunday (US/Canada), or Saturday (Middle East) to compare local week-of-year numbering alongside the ISO standard.',
      'Boundary dates in late December or early January clearly show when the ISO week-year differs from the Gregorian calendar year.',
    ],
    additionalInfo: 'Years that start on a Thursday (or leap years starting on Wednesday) have 53 ISO weeks instead of 52.',
    relatedSlugs: ['day-of-year', 'fiscal-year', 'date-calculator', 'working-days'],
    faqs: [
      {
        question: 'Why can January 1 belong to Week 52 or 53 of the previous year?',
        answer: 'In ISO 8601, a week belongs to whichever year contains its Thursday. If January 1 falls on a Friday, Saturday, or Sunday, its Thursday was in December of the previous year.',
      },
    ],
  },
  {
    slug: 'day-of-year',
    route: '/tools/day-of-year',
    name: 'Day of Year Calculator',
    shortName: 'Day of Year',
    description: 'Calculate the ordinal day number (1–366), remaining days, quarter, and year progress.',
    longDescription: 'Determine the exact ordinal day number for any date, how many days remain in the year, percentage completed, calendar quarter, and leap-year length.',
    category: 'date-calendar',
    categoryLabel: 'Date & Calendar',
    iconName: 'CalendarRange',
    keywords: ['ordinal date', 'day number', 'days left in year', 'quarter', 'year percentage'],
    seoTitle: 'Day of Year Calculator – Ordinal Day & Year Progress | Calander.Q',
    seoDescription: 'Find the day number (1–366), remaining days, percentage of year completed, and calendar quarter for any date with Calander.Q.',
    howItWorks: [
      'Select any date or jump to today to see its 1-based ordinal position within the year (1–365, or 1–366 in leap years).',
      'Alternatively, enter a year and ordinal day number to resolve the exact calendar month and day.',
    ],
    additionalInfo: 'Ordinal dates (YYYY-DDD) are defined in ISO 8601 and widely used in aviation, meteorology, satellite telemetry, and food-lot dating.',
    relatedSlugs: ['week-number', 'leap-year', 'date-calculator', 'fiscal-year'],
    faqs: [
      {
        question: 'How is the percentage of the year completed calculated?',
        answer: 'It divides the current ordinal day number by the total days in that specific year (365 for common years, 366 for leap years).',
      },
    ],
  },
  {
    slug: 'age-calculator',
    route: '/tools/age-calculator',
    name: 'Age Calculator',
    shortName: 'Age Calculator',
    description: 'Calculate exact chronological age in years, months, days, weeks, and next birthday countdown.',
    longDescription: 'Compute exact age from a date of birth as of today or any target date, including total days and weeks lived, birth weekday, and days until the next birthday.',
    category: 'date-calendar',
    categoryLabel: 'Date & Calendar',
    iconName: 'Cake',
    popular: true,
    featuredOnHomepage: true,
    keywords: ['age', 'birthday countdown', 'how old am i', 'days lived', 'birth weekday'],
    seoTitle: 'Age Calculator – Exact Age & Next Birthday Countdown | Calander.Q',
    seoDescription: 'Calculate exact age in years, months, days, weeks lived, birth weekday, and days until your next birthday with Calander.Q.',
    howItWorks: [
      'Enter your date of birth and optionally select a custom target date to calculate age on any past or future day.',
      'Month-length variations (28, 29, 30, and 31 days) and leap years are calculated using exact calendar borrowing.',
    ],
    additionalInfo: 'For birthdays on February 29, non-leap years display both the conventional March 1 observance and the exact count until the next February 29 leap year.',
    relatedSlugs: ['date-calculator', 'countdown', 'leap-year', 'day-of-year'],
    faqs: [
      {
        question: 'Can I calculate my age on a future or historical date?',
        answer: 'Yes. Change the "Age at date" field to any date on or after the date of birth to compute exact age on that day.',
      },
    ],
  },
  {
    slug: 'leap-year',
    route: '/tools/leap-year',
    name: 'Leap Year Checker',
    shortName: 'Leap Year',
    description: 'Verify Gregorian and Julian leap years, view divisibility rules, and list leap years in any range.',
    longDescription: 'Check whether any year is a leap year under both Gregorian and Julian rules, understand why century years differ, and generate leap-year lists across any span.',
    category: 'date-calendar',
    categoryLabel: 'Date & Calendar',
    iconName: 'CalendarCheck',
    keywords: ['leap year', 'gregorian leap rule', 'julian leap rule', 'february 29', 'century year'],
    seoTitle: 'Leap Year Checker – Gregorian & Julian Rules | Calander.Q',
    seoDescription: 'Check Gregorian and Julian leap years, learn why century years qualify, find previous and next leap years, and generate custom ranges.',
    howItWorks: [
      'Gregorian rule: divisible by 4, except century years (divisible by 100) unless also divisible by 400.',
      'Julian rule: every year divisible by 4 is a leap year with no century exception - which causes the Julian calendar to drift by ~3 days every 400 years.',
    ],
    additionalInfo: 'Years like 1900 and 2100 are leap years in the Julian calendar but common 365-day years in the Gregorian calendar, whereas 2000 and 2400 are leap years in both.',
    relatedSlugs: ['day-of-year', 'date-converter', 'date-calculator', 'week-number'],
    faqs: [
      {
        question: 'Why wasn’t 1900 a Gregorian leap year while 2000 was?',
        answer: 'Earth’s tropical year is ~365.2422 days, slightly shorter than 365.25. Skipping 3 leap days every 400 years (on 100-year marks not divisible by 400) brings the Gregorian average to 365.2425 days.',
      },
    ],
  },
  {
    slug: 'working-days',
    route: '/tools/working-days',
    name: 'Working Days Calculator',
    shortName: 'Working Days',
    description: 'Count business days between dates with configurable workweeks, regional holidays, and custom closures.',
    longDescription: 'Compute exact working days between any two dates by choosing your active workdays, excluding regional public holidays, and adding custom company or personal holidays.',
    category: 'date-calendar',
    categoryLabel: 'Date & Calendar',
    iconName: 'Briefcase',
    popular: true,
    featuredOnHomepage: true,
    keywords: ['business days', 'working days', 'workdays', 'exclude holidays', 'sla calculator'],
    seoTitle: 'Working Days Calculator – Business Days & Holidays | Calander.Q',
    seoDescription: 'Calculate business and working days between two dates with custom workweek days, regional public holidays, and custom excluded dates.',
    howItWorks: [
      'Select your start and end date (inclusive) and toggle which weekdays count as working days (e.g. Mon–Fri or Sun–Thu).',
      'Optionally load regional public holidays from Calander.Q’s holiday dataset and add any custom company holidays.',
      'View a clear breakdown of working days, non-working weekend days, and excluded holiday dates.',
    ],
    additionalInfo: 'Holidays that fall on an already non-working weekend day are counted under weekends rather than double-subtracted from working days.',
    relatedSlugs: ['date-calculator', 'holiday-finder', 'fiscal-year', 'week-number'],
    faqs: [
      {
        question: 'Can I configure Sunday–Thursday workweeks?',
        answer: 'Yes. Toggle any combination of Sunday through Saturday in the workweek selector to match Middle Eastern, 4-day, or retail schedules.',
      },
    ],
  },
  {
    slug: 'fiscal-year',
    route: '/tools/fiscal-year',
    name: 'Fiscal Year Calculator',
    shortName: 'Fiscal Year',
    description: 'Determine fiscal years, quarter start/end dates, and remaining days for major countries or custom schedules.',
    longDescription: 'Identify the current fiscal year, Q1–Q4 quarter boundaries, elapsed percentage, and remaining days for India, the US, UK, Japan, Australia, Canada, or custom fiscal start dates.',
    category: 'date-calendar',
    categoryLabel: 'Date & Calendar',
    iconName: 'Landmark',
    keywords: ['financial year', 'fiscal quarter', 'fy calculator', 'india fy', 'us federal fy', 'uk tax year'],
    seoTitle: 'Fiscal Year Calculator – Financial Quarters & Dates | Calander.Q',
    seoDescription: 'Calculate fiscal year dates, Q1–Q4 quarters, and remaining days for India, US, UK, Australia, Japan, Canada, or any custom financial year.',
    howItWorks: [
      'Pick a country preset (such as India April 1, US Federal October 1, UK Tax Year April 6, Australia July 1) or set any custom month and day.',
      'Enter any reference date to identify its fiscal year label, exact start and end dates, all four quarters, and remaining days.',
    ],
    additionalInfo: 'Fiscal years are typically named after the calendar year in which they end (for example, April 1, 2026 – March 31, 2027 is FY 2026–27 / FY27).',
    relatedSlugs: ['working-days', 'week-number', 'day-of-year', 'date-calculator'],
    faqs: [
      {
        question: 'Why does the UK personal tax year start on April 6?',
        answer: 'Following Great Britain’s 1752 switch from the Julian to the Gregorian calendar (and the 1800 leap-year adjustment), the traditional March 25 Lady Day financial start shifted forward to April 6.',
      },
    ],
  },
  {
    slug: 'countdown',
    route: '/tools/countdown',
    name: 'Countdown Timer',
    shortName: 'Countdown Timer',
    description: 'Track live multi-event countdowns with days, hours, minutes, seconds, and optional alerts.',
    longDescription: 'Create, edit, pause, and persist multiple live countdown timers to any future date, time, and timezone with optional browser completion notifications.',
    category: 'time-scheduling',
    categoryLabel: 'Time & Scheduling',
    iconName: 'Timer',
    popular: true,
    featuredOnHomepage: true,
    keywords: ['countdown', 'event timer', 'days until', 'live countdown', 'multiple countdowns'],
    seoTitle: 'Countdown Timer – Multiple Live Event Countdowns | Calander.Q',
    seoDescription: 'Create persistent live countdowns to any date and time with days, hours, minutes, seconds, pause/resume controls, and optional browser alerts.',
    howItWorks: [
      'Add any event name, target date, and target time to launch a live second-by-second countdown.',
      'All countdowns persist automatically in your browser storage across refreshes, and can be edited, paused, or removed anytime.',
    ],
    additionalInfo: 'Enable optional browser notifications to receive a desktop or mobile alert the moment a countdown reaches zero while the page is open.',
    relatedSlugs: ['date-calculator', 'age-calculator', 'time-zone-converter', 'holiday-finder'],
    faqs: [
      {
        question: 'Are my countdowns saved if I close or refresh the page?',
        answer: 'Yes. Your countdown list is stored locally in your browser so every timer resumes automatically when you return.',
      },
    ],
  },
  {
    slug: 'time-zone-converter',
    route: '/tools/time-zone-converter',
    name: 'Time Zone Converter',
    shortName: 'Time Zone Converter',
    description: 'Convert dates and times across worldwide cities and IANA time zones with full DST support.',
    longDescription: 'Search global cities or IANA identifiers, convert any date and time between zones, compare multiple cities side by side, and inspect UTC offsets and daylight saving transitions.',
    category: 'time-scheduling',
    categoryLabel: 'Time & Scheduling',
    iconName: 'Clock',
    popular: true,
    featuredOnHomepage: true,
    keywords: ['timezone converter', 'world clock', 'utc offset', 'dst', 'iana timezone', 'city time'],
    seoTitle: 'Time Zone Converter – Worldwide Cities & IANA DST | Calander.Q',
    seoDescription: 'Convert dates and times accurately across global cities and IANA time zones with automatic daylight saving handling and UTC offsets.',
    howItWorks: [
      'Pick a source city or IANA timezone, choose a date and local time, and add one or more destination zones.',
      'Conversions use the browser’s native IANA timezone database so historical and upcoming Daylight Saving Time rules are exact for the selected date.',
    ],
    additionalInfo: 'Date rollover indicators (+1 day / -1 day) highlight whenever crossing the international date line or midnight shifts the local calendar date.',
    relatedSlugs: ['meeting-planner', 'countdown', 'sunrise-sunset', 'recurrence-generator'],
    faqs: [
      {
        question: 'Does the converter automatically adjust for Daylight Saving Time?',
        answer: 'Yes. Offsets are evaluated for the exact calendar date you choose - so a March vs. July conversion between New York and London reflects exact DST changes.',
      },
    ],
  },
  {
    slug: 'meeting-planner',
    route: '/tools/meeting-planner',
    name: 'Global Meeting Planner',
    shortName: 'Meeting Planner',
    description: 'Compare working hours across multiple cities and find DST-safe meeting slots effortlessly.',
    longDescription: 'Add participant cities across time zones, pick a meeting date and duration, visualize 24-hour working-hour overlaps, highlight unavailable night hours, and copy a formatted invite summary.',
    category: 'time-scheduling',
    categoryLabel: 'Time & Scheduling',
    iconName: 'Users',
    popular: true,
    featuredOnHomepage: true,
    keywords: ['meeting planner', 'timezone overlap', 'international meeting', 'working hours', 'dst'],
    seoTitle: 'Global Meeting Planner – Multi-City Overlap Finder | Calander.Q',
    seoDescription: 'Compare working hours across worldwide cities, handle DST transitions, identify ideal meeting times, and copy participant schedules.',
    howItWorks: [
      'Add 2 to 8 participant cities, pick your target meeting date, and choose a meeting duration.',
      'Standard business hours (09:00–17:00), extended hours (07:00–09:00 & 17:00–21:00), and overnight hours are color-coded across all 24 hours.',
      'Click any row to select a slot and copy a ready-to-share schedule showing every participant’s local start and end time.',
    ],
    additionalInfo: 'Because DST transitions occur on different dates in North America, Europe, and the Southern Hemisphere, always pick the actual meeting date rather than assuming a static offset.',
    relatedSlugs: ['time-zone-converter', 'working-days', 'recurrence-generator', 'countdown'],
    faqs: [
      {
        question: 'How are ideal meeting times ranked?',
        answer: 'Slots where all participants fall inside standard 09:00–17:00 business hours rank highest, followed by slots minimizing late-night or early-morning hours.',
      },
    ],
  },
  {
    slug: 'recurrence-generator',
    route: '/tools/recurrence-generator',
    name: 'Recurrence & RRULE Generator',
    shortName: 'Recurrence Generator',
    description: 'Build daily, weekly, monthly, and yearly repeating schedules and export standard .ics files.',
    longDescription: 'Configure complex recurring patterns - every X days/weeks, specific weekdays, Nth or last weekday of the month - preview upcoming occurrences, and export an RFC 5545 .ics calendar file.',
    category: 'time-scheduling',
    categoryLabel: 'Time & Scheduling',
    iconName: 'Repeat',
    keywords: ['rrule', 'recurring events', 'ics generator', 'monthly nth weekday', 'schedule'],
    seoTitle: 'Recurrence Generator – RFC 5545 RRULE & .ics Export | Calander.Q',
    seoDescription: 'Generate daily, weekly, monthly, and yearly recurring dates including Nth/last weekday patterns, inspect the RRULE, and export to .ics.',
    howItWorks: [
      'Select frequency (Daily, Weekly, Monthly, or Yearly), repeat interval, and pattern constraints such as specific weekdays or "Last Friday of the month".',
      'Set an end condition by total repetitions or end date to generate every upcoming occurrence and its exact RFC 5545 RRULE string.',
      'Download a ready-to-import .ics file compatible with Calander.Q, Apple Calendar, Google Calendar, and Outlook.',
    ],
    additionalInfo: 'Monthly day-of-month rules (such as the 31st) gracefully skip or clamp months according to standard calendar rules while preserving exact Nth/last weekday semantics.',
    relatedSlugs: ['meeting-planner', 'working-days', 'date-calculator', 'holiday-finder'],
    faqs: [
      {
        question: 'Can I import the exported .ics file into Google or Apple Calendar?',
        answer: 'Yes. The generated file follows RFC 5545 iCalendar VEVENT and RRULE standards and imports cleanly into all major calendar apps.',
      },
    ],
  },
  {
    slug: 'moon-phase',
    route: '/tools/moon-phase',
    name: 'Moon Phase Calculator',
    shortName: 'Moon Phase',
    description: 'Track lunar phases, illumination percentage, moon age, monthly lunar calendars, and moonrise.',
    longDescription: 'Explore accurate astronomical moon phase calculations for any date - illumination percentage, lunar age, waxing/waning stage, upcoming New and Full Moons, monthly phase grid, and approximate moonrise/moonset.',
    category: 'astronomy-solar',
    categoryLabel: 'Astronomy & Solar',
    iconName: 'Moon',
    popular: true,
    featuredOnHomepage: true,
    keywords: ['moon phase', 'full moon', 'new moon', 'lunar calendar', 'illumination', 'moonrise'],
    seoTitle: 'Moon Phase Calculator – Illumination & Lunar Calendar | Calander.Q',
    seoDescription: 'Check moon phase, illumination percentage, moon age, upcoming Full and New Moons, monthly lunar calendar, and approximate moonrise/moonset.',
    howItWorks: [
      'Uses synodic lunar cycle ephemeris calculations (29.530588853-day mean synodic month with orbital anomaly correction) to determine phase angle and illuminated fraction.',
      'Pick any date and optional city/coordinates to inspect the full monthly moon phase calendar and local moonrise/moonset estimates.',
    ],
    additionalInfo: 'The lunar synodic cycle averages 29 days, 12 hours, 44 minutes. Because the Moon’s orbit is elliptical, individual lunations vary between 29.27 and 29.83 days.',
    relatedSlugs: ['sunrise-sunset', 'date-converter', 'holiday-finder', 'day-of-year'],
    faqs: [
      {
        question: 'Why does moonrise shift later each day?',
        answer: 'As the Moon orbits Earth eastward about 13° per day, Earth must rotate roughly 50 minutes farther each day to bring the Moon back to the eastern horizon.',
      },
    ],
  },
  {
    slug: 'sunrise-sunset',
    route: '/tools/sunrise-sunset',
    name: 'Sunrise & Sunset Calculator',
    shortName: 'Sunrise & Sunset',
    description: 'Compute sunrise, sunset, solar noon, twilight phases, golden hour, and blue hour worldwide.',
    longDescription: 'Search global cities or enter exact latitude and longitude to calculate sunrise, sunset, solar noon, day length, civil/nautical/astronomical twilight, golden hour, blue hour, and seasonal comparisons.',
    category: 'astronomy-solar',
    categoryLabel: 'Astronomy & Solar',
    iconName: 'Sunrise',
    keywords: ['sunrise', 'sunset', 'solar noon', 'golden hour', 'blue hour', 'twilight', 'day length'],
    seoTitle: 'Sunrise & Sunset Calculator – Twilight & Golden Hour | Calander.Q',
    seoDescription: 'Calculate accurate sunrise, sunset, solar noon, day length, civil/nautical/astronomical twilight, golden hour, and blue hour for any location.',
    howItWorks: [
      'Implements the NOAA Solar Calculation equations using Julian Day, geometric mean solar longitude, equation of time, solar declination, and atmospheric refraction (-0.833°).',
      'Calculates Civil (-6°), Nautical (-12°), and Astronomical (-18°) twilight boundaries alongside photographer’s Golden Hour and Blue Hour windows.',
      'Gracefully identifies Polar Day (midnight sun) and Polar Night when the Sun never crosses the horizon at high latitudes.',
    ],
    additionalInfo: 'Use the Seasonal Comparison table to contrast your selected date directly against the March Equinox, June Solstice, September Equinox, and December Solstice at the same coordinates.',
    relatedSlugs: ['moon-phase', 'time-zone-converter', 'day-of-year', 'date-calculator'],
    faqs: [
      {
        question: 'What is the difference between Golden Hour and Blue Hour?',
        answer: 'Golden Hour occurs while the sun is low above the horizon (between -4° and +6°), casting warm directional light. Blue Hour happens just before sunrise and after sunset (sun between -6° and -4°), giving the sky a deep twilight blue tone.',
      },
    ],
  },
  {
    slug: 'holiday-finder',
    route: '/tools/holiday-finder',
    name: 'Holiday & Festival Finder',
    shortName: 'Holiday Finder',
    description: 'Explore public holidays, religious observances, and cultural festivals linked to world calendars.',
    longDescription: 'Browse and filter public holidays, national observances, religious holy days, and cultural festivals by country, region, year, and category - with links to their source calendar systems.',
    category: 'holidays-observances',
    categoryLabel: 'Holidays & Observances',
    iconName: 'Flag',
    popular: true,
    featuredOnHomepage: true,
    keywords: ['public holidays', 'festivals', 'observances', 'religious holidays', 'country holidays'],
    seoTitle: 'Holiday & Festival Finder – Worldwide Holidays & Dates | Calander.Q',
    seoDescription: 'Search public holidays, cultural festivals, religious holy days, and international observances by country, year, and calendar system.',
    howItWorks: [
      'Filter by country/region, year, and category (Public & National, Cultural Festivals, Religious Observances, or International Days).',
      'Each entry displays its exact date, weekday, regional applicability, and linked world calendar system where relevant.',
      'Lunar and moon-sighting observances are explicitly tagged as observational so you know when local sightings can vary by ±1 day.',
    ],
    additionalInfo: 'All holiday lookups draw directly from the unified Calander.Q regional holiday and world calendar event datasets - no invented placeholder dates.',
    relatedSlugs: ['working-days', 'date-converter', 'moon-phase', 'countdown'],
    faqs: [
      {
        question: 'Why are some festivals marked as observational?',
        answer: 'Festivals tied to crescent moon visibility or regional sunrise tithi rules (such as Eid or local lunar observances) can vary by one day depending on local astronomical sighting announcements.',
      },
    ],
  },
];

export const TOOLS_BY_SLUG: Record<ToolSlug, ToolDefinition> = TOOLS_CATALOG.reduce(
  (acc, item) => {
    acc[item.slug] = item;
    return acc;
  },
  {} as Record<ToolSlug, ToolDefinition>
);

export const RECENT_TOOLS_STORAGE_KEY = 'calander_q_recent_tools_v1';

export function recordRecentTool(slug: ToolSlug): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(RECENT_TOOLS_STORAGE_KEY);
    const existing: ToolSlug[] = raw ? JSON.parse(raw) : [];
    const next = [slug, ...existing.filter((s) => s !== slug && s in TOOLS_BY_SLUG)].slice(0, 6);
    window.localStorage.setItem(RECENT_TOOLS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage restrictions
  }
}

export function getRecentTools(): ToolDefinition[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_TOOLS_STORAGE_KEY);
    const slugs: ToolSlug[] = raw ? JSON.parse(raw) : [];
    return slugs.map((s) => TOOLS_BY_SLUG[s]).filter(Boolean);
  } catch {
    return [];
  }
}

export function getToolSlugFromPathname(pathname: string): ToolSlug | 'directory' | null {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/tools') return 'directory';
  if (clean.startsWith('/tools/')) {
    const slug = clean.slice('/tools/'.length) as ToolSlug;
    if (slug in TOOLS_BY_SLUG) return slug;
    return 'directory';
  }
  return null;
}
