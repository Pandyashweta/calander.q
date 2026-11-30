import { CalendarEvent, CalendarGroup, CalendarLayer } from '../types/calendar';

export const INITIAL_GROUPS: CalendarGroup[] = [
  { id: 'cultural-festivals', label: 'Global Observances', isCulturalGroup: true },
  { id: 'local-calendars', label: 'My Calendars' },
  { id: 'google-calendars', label: 'Google Calendar', isGoogleGroup: true },
];

export const INITIAL_LAYERS: CalendarLayer[] = [
  // Global Observances (unchecked by default so workspace starts clean)
  {
    id: 'world-observances',
    name: 'World Calendar Festivals',
    groupId: 'world-calendars',
    color: 'teal',
    visible: false,
    type: 'world',
    description: 'Chinese New Year, Rosh Hashanah, Ramadan, Nowruz, Parsi Navroz, Losar, Songkran & more',
  },
  {
    id: 'global-days',
    name: 'International Days',
    groupId: 'world-calendars',
    color: 'indigo',
    visible: false,
    type: 'world',
    description: 'UN observances, global awareness, science & cultural days worldwide',
  },

  // Clean Local Calendars (stored on this device; unchecked on clean sign-in, auto-enabled when adding an event)
  {
    id: 'personal',
    name: 'Event',
    groupId: 'local-calendars',
    color: 'blue',
    visible: false,
    type: 'personal',
    icon: 'calendar',
  },
  {
    id: 'birthdays',
    name: 'Birthday',
    groupId: 'local-calendars',
    color: 'amber',
    visible: false,
    type: 'personal',
    icon: 'cake',
  },
];

/**
 * Starts completely clean with zero fake sample events.
 */
export function buildInitialEvents(): CalendarEvent[] {
  return [];
}
