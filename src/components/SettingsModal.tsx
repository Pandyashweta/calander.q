import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpDown,
  Bell,
  Calendar,
  CalendarDays,
  Check,
  CheckCircle2,
  CloudSun,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Keyboard,
  LocateFixed,
  LogOut,
  Monitor,
  Moon,
  RefreshCw,
  Search,
  Smartphone,
  Sun,
  Upload,
} from 'lucide-react';
import {
  CalendarEvent,
  CalendarLayer,
  GoogleUserProfile,
  TimezoneOption,
  WorldCalendarGroupId,
  WorldCalendarSystemId,
} from '../types/calendar';
import { WeatherUnits } from '../services/weatherService';
import {
  MASTER_REFERENCE_LINKS,
  WORLD_CALENDAR_GROUPS,
  WORLD_CALENDAR_SYSTEMS,
  convertToWorldCalendar,
} from '../data/worldCalendars';
import { COLOR_THEMES, MONTH_NAMES, TIMEZONE_OPTIONS } from '../utils/dateUtils';
import {
  HOLIDAY_REGIONS,
  HolidayRegionCode,
  getRegionLabel,
} from '../utils/deviceUtils';
import { buildIcs, downloadIcs, parseIcsEvents } from '../utils/icsExport';
import { validateIcsUploadFile } from '../utils/security';

export type SettingsTab =
  | 'festivals'
  | 'world'
  | 'display'
  | 'notifications'
  | 'sync'
  | 'shortcuts'
  | 'google'
  | 'apps';

export interface LanguageOption {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  region: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: 'US', region: 'Global / International' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', flag: 'IN', region: 'Gujarat, India' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: 'IN', region: 'India' },
  { code: 'sa', name: 'Sanskrit', nativeName: 'संस्कृतम्', flag: 'IN', region: 'Classical India' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', flag: 'ES', region: 'Spain & Latin America' },
  { code: 'fr', name: 'French', nativeName: 'Français', flag: 'FR', region: 'France & Francophonie' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', flag: 'DE', region: 'Germany & Central Europe' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: 'SA', region: 'Middle East & North Africa' },
  { code: 'zh', name: 'Chinese', nativeName: '中文 (简体)', flag: 'CN', region: 'East Asia' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: 'JP', region: 'Japan' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', flag: 'RU', region: 'Eastern Europe' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: 'BR', region: 'Brazil & Portugal' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', flag: 'IT', region: 'Italy' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', flag: 'KR', region: 'South Korea' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', flag: 'IN', region: 'West Bengal & Bangladesh' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', flag: 'IN', region: 'Maharashtra, India' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', flag: 'IN', region: 'Tamil Nadu & Sri Lanka' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', flag: 'IN', region: 'Andhra Pradesh & Telangana' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', flag: 'PK', region: 'South Asia' },
  { code: 'ne', name: 'Nepali', nativeName: 'नेपाली', flag: 'NP', region: 'Nepal & Himalayas' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', flag: 'IN', region: 'Punjab, India' },
];

const SHORTCUT_CATEGORIES = [
  {
    name: 'Navigation & Views',
    items: [
      { keys: ['T'], desc: 'Jump to Today' },
      { keys: ['D', 'or', '1'], desc: 'Day view' },
      { keys: ['3'], desc: '3-Day view' },
      { keys: ['5'], desc: '5-Day view' },
      { keys: ['W'], desc: 'Week view' },
      { keys: ['M'], desc: 'Month view' },
      { keys: ['J', 'or', '→'], desc: 'Next period' },
      { keys: ['K', 'or', '←'], desc: 'Previous period' },
      { keys: ['.'], desc: 'Go to date or festival' },
    ],
  },
  {
    name: 'Events & Actions',
    items: [
      { keys: ['C', 'or', 'N'], desc: 'New event' },
      { keys: ['⌘/Ctrl', 'K'], desc: 'Command menu' },
      { keys: ['/'], desc: 'Search events & festivals' },
      { keys: ['⌘/Ctrl', 'E'], desc: 'Import / export .ics' },
      { keys: ['S'], desc: 'Share availability' },
      { keys: ['Esc'], desc: 'Close dialog' },
    ],
  },
  {
    name: 'Workspace',
    items: [
      { keys: ['['], desc: 'Toggle left sidebar' },
      { keys: [']'], desc: 'Toggle right panel' },
      { keys: ['H'], desc: 'Toggle holidays & festivals' },
      { keys: ['G'], desc: 'Toggle Gujarati Tithis' },
      { keys: ['⌘/Ctrl', ','], desc: 'Open Settings' },
      { keys: ['?'], desc: 'Keyboard shortcuts' },
    ],
  },
];

interface SettingsModalProps {
  open?: boolean;
  initialTab?: SettingsTab;
  onSelectTab?: (tab: SettingsTab) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  anchorDate: Date;
  layers: CalendarLayer[];
  events: CalendarEvent[];
  gujaratiScript: boolean;
  holidayRegion: HolidayRegionCode;
  primaryCalendar: WorldCalendarSystemId;
  enabledWorldCalendars: WorldCalendarSystemId[];
  headerSubCalendar: WorldCalendarSystemId | 'none';
  selectedLanguage?: string;
  onSelectLanguage?: (code: string) => void;
  primaryTz: TimezoneOption;
  secondaryTz: TimezoneOption;
  googleUser: GoogleUserProfile | null;
  googleSyncing: boolean;
  googleError: string | null;
  weatherLocationQuery: string;
  weatherUnits: WeatherUnits;
  onClose: () => void;
  onToggleLayer: (layerId: string) => void;
  onToggleAllCultural: () => void;
  onToggleGujaratiScript: () => void;
  onSetHolidayRegion: (region: HolidayRegionCode) => void;
  onSetPrimaryCalendar: (id: WorldCalendarSystemId) => void;
  onToggleWorldCalendar: (id: WorldCalendarSystemId) => void;
  onEnableAllWorldCalendars: (enable: boolean) => void;
  onSetHeaderSubCalendar: (id: WorldCalendarSystemId | 'none') => void;
  onSetPrimaryTz: (tz: TimezoneOption) => void;
  onSetSecondaryTz: (tz: TimezoneOption) => void;
  onSetWeatherLocationQuery: (city: string) => void;
  onSetWeatherUnits: (units: WeatherUnits) => void;
  onUseWeatherGeolocation: () => void;
  onGoogleSignIn: () => void;
  onGoogleSync: () => void;
  onGoogleLogout: () => void;
  onImportEvents: (importedEvents: CalendarEvent[]) => void;
  onOpenDownloadHub?: () => void;
  notificationsEnabled?: boolean;
  notificationLeadMinutes?: number;
  onToggleNotifications?: () => void;
  onSetNotificationLeadMinutes?: (minutes: number) => void;
  onSendTestNotification?: () => void;
  showToast?: (msg: string) => void;
}

const Switch: React.FC<{ checked: boolean; onChange: () => void; label: string }> = ({
  checked,
  onChange,
  label,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={onChange}
    className={`relative inline-flex h-[19px] w-[34px] shrink-0 items-center rounded-full transition-colors cursor-pointer ${
      checked ? 'bg-[#18181B] dark:bg-[#F4F4F5]' : 'bg-[#D6D6D3] dark:bg-[#32323A]'
    }`}
  >
    <span
      className={`inline-block h-[15px] w-[15px] transform rounded-full shadow-xs transition-transform ${
        checked
          ? 'translate-x-[17px] bg-white dark:bg-[#111114]'
          : 'translate-x-[2px] bg-white dark:bg-[#A1A1AA]'
      }`}
    />
  </button>
);

export const GoogleSignInButton: React.FC<{
  onClick: () => void;
  disabled?: boolean;
  compact?: boolean;
}> = ({ onClick, disabled, compact }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={`w-full bg-white dark:bg-[#1C1C22] hover:bg-[#F7F7F5] dark:hover:bg-[#24242C] active:bg-[#EFEFED] border border-[#D8D8D4] dark:border-[#32323B] rounded-[6px] text-[#27272A] dark:text-[#F4F4F5] font-medium flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-60 ${
      compact ? 'h-[32px] px-2.5 text-[12px]' : 'h-[36px] px-4 text-[13px]'
    }`}
  >
    <svg
      version="1.1"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      className={compact ? 'w-4 h-4 shrink-0' : 'w-[17px] h-[17px] shrink-0'}
      aria-hidden="true"
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
      <path fill="none" d="M0 0h48v48H0z" />
    </svg>
    <span className="truncate">Sign in with Google</span>
  </button>
);

const NAV_GROUPS: Array<{
  title: string;
  items: Array<{ id: SettingsTab; label: string; icon: React.ComponentType<{ className?: string }> }>;
}> = [
  {
    title: 'Calendars',
    items: [
      { id: 'festivals', label: 'Holidays & Calendars', icon: CalendarDays },
      { id: 'world', label: 'World Calendars', icon: Globe },
    ],
  },
  {
    title: 'Preferences',
    items: [
      { id: 'display', label: 'Display & Weather', icon: CloudSun },
      { id: 'notifications', label: 'Notifications', icon: Bell },
      { id: 'shortcuts', label: 'Keyboard Shortcuts', icon: Keyboard },
    ],
  },
  {
    title: 'Connections',
    items: [
      { id: 'sync', label: 'Import & Export', icon: ArrowUpDown },
      { id: 'google', label: 'Google Calendar', icon: Calendar },
      { id: 'apps', label: 'Desktop & Mobile', icon: Smartphone },
    ],
  },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open = true,
  initialTab = 'festivals',
  onSelectTab,
  darkMode,
  onToggleDarkMode,
  anchorDate,
  layers,
  events,
  gujaratiScript,
  holidayRegion,
  primaryCalendar,
  enabledWorldCalendars,
  headerSubCalendar,
  primaryTz,
  secondaryTz,
  googleUser,
  googleSyncing,
  googleError,
  weatherLocationQuery,
  weatherUnits,
  onClose,
  onToggleLayer,
  onToggleGujaratiScript,
  onSetHolidayRegion,
  onSetPrimaryCalendar,
  onToggleWorldCalendar,
  onEnableAllWorldCalendars,
  onSetHeaderSubCalendar,
  onSetPrimaryTz,
  onSetSecondaryTz,
  onSetWeatherLocationQuery,
  onSetWeatherUnits,
  onUseWeatherGeolocation,
  onGoogleSignIn,
  onGoogleSync,
  onGoogleLogout,
  onImportEvents,
  onOpenDownloadHub,
  notificationsEnabled = false,
  notificationLeadMinutes = 10,
  onToggleNotifications,
  onSetNotificationLeadMinutes,
  onSendTestNotification,
  showToast,
}) => {
  const [tab, setTab] = useState<SettingsTab>(initialTab);
  const [worldFilter, setWorldFilter] = useState('');
  const [worldGroupFilter, setWorldGroupFilter] = useState<WorldCalendarGroupId | 'all'>('all');
  const [shortcutFilter, setShortcutFilter] = useState('');
  const [shortcutOs, setShortcutOs] = useState<'mac' | 'win'>(() =>
    typeof navigator !== 'undefined' && /mac/i.test(navigator.platform) ? 'mac' : 'win'
  );
  const [cityDraft, setCityDraft] = useState(weatherLocationQuery);

  const [selectedExportLayers, setSelectedExportLayers] = useState<Set<string>>(
    () => new Set(layers.filter((l) => l.type === 'personal' || l.type === 'custom').map((l) => l.id))
  );
  const [importStatus, setImportStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [exportSuccess, setExportSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const exportableLayers = useMemo(
    () => layers.filter((l) => l.type === 'personal' || l.type === 'custom' || l.type === 'google'),
    [layers]
  );

  React.useEffect(() => {
    setCityDraft(weatherLocationQuery);
  }, [weatherLocationQuery]);

  React.useEffect(() => {
    if (open) {
      setTab(initialTab);
      setImportStatus(null);
      setExportSuccess(false);
      setSelectedExportLayers(
        new Set(
          layers
            .filter((l) => l.type === 'personal' || l.type === 'custom' || l.type === 'google')
            .map((l) => l.id)
        )
      );
    }
  }, [open, initialTab, layers]);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const allTimezoneOptions = useMemo(() => {
    const map = new Map<string, TimezoneOption>();
    if (primaryTz) map.set(primaryTz.id, primaryTz);
    if (secondaryTz) map.set(secondaryTz.id, secondaryTz);
    for (const tz of TIMEZONE_OPTIONS) {
      if (!map.has(tz.id)) map.set(tz.id, tz);
    }
    return Array.from(map.values());
  }, [primaryTz, secondaryTz]);

  const regionalHolidayLayers = useMemo(
    () =>
      layers.filter(
        (l) =>
          l.id === 'national-holidays' ||
          l.id === 'indian-festivals' ||
          l.id === 'gujarati-calendar'
      ),
    [layers]
  );

  const globalObservanceLayers = useMemo(
    () => layers.filter((l) => l.id === 'world-observances' || l.id === 'global-days'),
    [layers]
  );

  const localLayers = useMemo(
    () => layers.filter((l) => l.type === 'personal' || l.type === 'custom'),
    [layers]
  );

  const googleLayers = useMemo(
    () => layers.filter((l) => l.type === 'google'),
    [layers]
  );

  const enabledSet = useMemo(() => new Set(enabledWorldCalendars), [enabledWorldCalendars]);

  const worldConversions = useMemo(() => {
    const q = worldFilter.trim().toLowerCase();
    return WORLD_CALENDAR_SYSTEMS.filter((s) => {
      if (worldGroupFilter !== 'all' && s.group !== worldGroupFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.region.toLowerCase().includes(q) ||
        s.status.toLowerCase().includes(q)
      );
    }).map((meta) => ({
      meta,
      val: convertToWorldCalendar(anchorDate, meta.id, gujaratiScript),
    }));
  }, [anchorDate, gujaratiScript, worldFilter, worldGroupFilter]);

  const eventsToExport = useMemo(
    () => events.filter((ev) => selectedExportLayers.has(ev.calendarId)),
    [events, selectedExportLayers]
  );

  const handleDownloadIcs = () => {
    const icsText = buildIcs(eventsToExport, layers, {
      calendarName: 'Calander.Q Export',
      timezone: primaryTz.id,
      scope: 'all',
    });
    const dateStr = new Date().toISOString().split('T')[0];
    downloadIcs(`calander-q-export-${dateStr}.ics`, icsText);
    setExportSuccess(true);
    showToast?.(`Exported ${eventsToExport.length} events to .ics`);
    window.setTimeout(() => setExportSuccess(false), 3000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateIcsUploadFile(file);
    if (check.ok === false) {
      setImportStatus({ type: 'error', message: check.message });
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const content = String(ev.target?.result || '');
        const parsed = parseIcsEvents(content, 'personal');
        if (parsed.length === 0) {
          setImportStatus({
            type: 'error',
            message: 'No valid events were found in that .ics file.',
          });
          return;
        }
        onImportEvents(parsed);
        setImportStatus({
          type: 'success',
          message: `Added ${parsed.length} event${parsed.length === 1 ? '' : 's'} to your calendar.`,
        });
        showToast?.(`Imported ${parsed.length} events from .ics`);
      } catch {
        setImportStatus({
          type: 'error',
          message: 'Could not read that .ics file. Please check the file format.',
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const formatShortcutKey = (key: string) => {
    if (key === '⌘/Ctrl') return shortcutOs === 'mac' ? '⌘' : 'Ctrl';
    return key;
  };

  if (!open) return null;

  return (
    <div className="h-screen w-screen bg-white dark:bg-[#111114] text-[#18181B] dark:text-[#F4F4F5] flex flex-col md:flex-row overflow-hidden transition-colors">
      {/* Left Navigation Rail — Calm, Native Desktop Style */}
      <aside className="md:w-[244px] shrink-0 bg-[#F7F7F5] dark:bg-[#16161A] border-b md:border-b-0 md:border-r border-[#E8E8E5] dark:border-[#24242B] flex flex-col">
        <div className="px-3.5 pt-3.5 pb-2.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-2 py-1 -ml-1 rounded-md text-[13px] font-medium text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-white hover:bg-[#ECECE8] dark:hover:bg-[#23232A] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to calendar</span>
          </button>

          <span className="text-[12px] font-semibold tracking-tight text-[#52525B] dark:text-[#A1A1AA] md:hidden">
            Calander<span className="text-[#991B1B] dark:text-[#B91C1C]">.Q</span>
          </span>
        </div>

        <nav
          aria-label="Settings sections"
          className="px-2.5 pb-3 md:pb-5 flex md:flex-col gap-4 overflow-x-auto md:overflow-x-visible md:overflow-y-auto cal-scroll flex-1"
        >
          {NAV_GROUPS.map((group) => (
            <div key={group.title} className="flex md:flex-col gap-0.5 shrink-0">
              <div className="hidden md:block px-2.5 pt-2 pb-1 text-[11px] font-medium text-[#8C8C88] dark:text-[#71717A]">
                {group.title}
              </div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTab(item.id);
                      onSelectTab?.(item.id);
                    }}
                    className={`md:w-full shrink-0 flex items-center justify-between gap-2 px-2.5 py-[7px] rounded-md text-[13px] transition-colors text-left cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#E9E9E5] dark:bg-[#25252D] text-[#18181B] dark:text-white font-medium'
                        : 'text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#EFEFED] dark:hover:bg-[#1E1E24] hover:text-[#18181B] dark:hover:text-white font-normal'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-3.5 h-3.5 shrink-0 opacity-75" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.id === 'world' && enabledWorldCalendars.length > 0 && (
                      <span className="text-[11px] text-[#71717A] tabular-nums">
                        {enabledWorldCalendars.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="hidden md:flex items-center justify-between px-4 py-3 border-t border-[#E8E8E5] dark:border-[#24242B] text-[12px] text-[#71717A]">
          <span className="font-medium text-[#3F3F46] dark:text-[#D4D4D8]">
            Calander<span className="text-[#991B1B] dark:text-[#B91C1C]">.Q</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="text-[12px] text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-white cursor-pointer"
          >
            Esc
          </button>
        </div>
      </aside>

      {/* Main Content Pane — Quiet, Flat, Editorial Settings */}
      <main className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden cal-scroll px-5 sm:px-10 md:px-14 py-7 sm:py-10 bg-white dark:bg-[#111114]">
        <div className="max-w-[680px] w-full">
          {/* ==================== TAB 1: HOLIDAYS & CALENDARS ==================== */}
          {tab === 'festivals' && (
            <div className="space-y-9">
              <div>
                <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-[#18181B] dark:text-white">
                  Holidays &amp; Calendars
                </h1>
                <p className="text-[13px] text-[#71717A] dark:text-[#A1A1AA] mt-1">
                  Pick your country for public holidays and choose which festival layers show on your calendar.
                </p>
              </div>

              {/* Country / Region Row */}
              <div className="border-t border-[#ECECE9] dark:border-[#24242B] pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-[13.5px] font-medium text-[#18181B] dark:text-[#F4F4F5]">
                    Country &amp; region
                  </div>
                  <div className="text-[12px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
                    Sets which national public holidays are displayed.
                  </div>
                </div>
                <select
                  value={holidayRegion}
                  onChange={(e) => onSetHolidayRegion(e.target.value as HolidayRegionCode)}
                  className="w-full sm:w-[210px] h-[34px] bg-white dark:bg-[#18181D] border border-[#DCDCD8] dark:border-[#2E2E36] rounded-md px-2.5 text-[13px] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#18181B] dark:focus:border-[#A1A1AA]"
                >
                  {HOLIDAY_REGIONS.map((reg) => (
                    <option key={reg.code} value={reg.code}>
                      {reg.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Regional Holidays & Festivals */}
              <section className="space-y-1">
                <h2 className="text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] pb-2 border-b border-[#ECECE9] dark:border-[#24242B]">
                  Regional holidays &amp; festivals
                </h2>
                <div className="divide-y divide-[#F2F2EF] dark:divide-[#202026]">
                  {regionalHolidayLayers.map((layer) => {
                    const theme = COLOR_THEMES[layer.color] || COLOR_THEMES.crimson;
                    return (
                      <div key={layer.id} className="py-3.5 flex items-center justify-between gap-4">
                        <div className="flex items-start gap-3 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0"
                            style={{ backgroundColor: theme.dot }}
                          />
                          <div className="min-w-0">
                            <div className="text-[13.5px] font-medium text-[#18181B] dark:text-[#F4F4F5]">
                              {layer.id === 'national-holidays'
                                ? `Public Holidays (${getRegionLabel(holidayRegion)})`
                                : layer.id === 'gujarati-calendar'
                                ? 'Gujarati Tithis & Panchang'
                                : layer.name}
                            </div>
                            {layer.description && (
                              <div className="text-[12px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5 leading-snug">
                                {layer.description}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          {layer.id === 'gujarati-calendar' && layer.visible && (
                            <button
                              type="button"
                              onClick={onToggleGujaratiScript}
                              className="px-2 py-0.5 rounded border border-[#DCDCD8] dark:border-[#2E2E36] text-[11px] font-medium text-[#52525B] dark:text-[#D4D4D8] hover:bg-[#F4F4F2] dark:hover:bg-[#1E1E24] cursor-pointer"
                            >
                              {gujaratiScript ? 'ગુજરાતી' : 'English'}
                            </button>
                          )}
                          <Switch
                            checked={layer.visible}
                            onChange={() => onToggleLayer(layer.id)}
                            label={`Toggle ${layer.name}`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Global & Cultural Observances */}
              <section className="space-y-1">
                <h2 className="text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] pb-2 border-b border-[#ECECE9] dark:border-[#24242B]">
                  Global observances
                </h2>
                <div className="divide-y divide-[#F2F2EF] dark:divide-[#202026]">
                  {globalObservanceLayers.map((layer) => {
                    const theme = COLOR_THEMES[layer.color] || COLOR_THEMES.teal;
                    return (
                      <div key={layer.id} className="py-3.5 flex items-center justify-between gap-4">
                        <div className="flex items-start gap-3 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0"
                            style={{ backgroundColor: theme.dot }}
                          />
                          <div className="min-w-0">
                            <div className="text-[13.5px] font-medium text-[#18181B] dark:text-[#F4F4F5]">
                              {layer.name}
                            </div>
                            {layer.description && (
                              <div className="text-[12px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5 leading-snug">
                                {layer.description}
                              </div>
                            )}
                          </div>
                        </div>
                        <Switch
                          checked={layer.visible}
                          onChange={() => onToggleLayer(layer.id)}
                          label={`Toggle ${layer.name}`}
                        />
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Personal Calendars */}
              <section className="space-y-1">
                <h2 className="text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] pb-2 border-b border-[#ECECE9] dark:border-[#24242B]">
                  Personal calendars
                </h2>
                <div className="divide-y divide-[#F2F2EF] dark:divide-[#202026]">
                  {localLayers.map((layer) => {
                    const theme = COLOR_THEMES[layer.color] || COLOR_THEMES.blue;
                    return (
                      <div key={layer.id} className="py-3 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: theme.dot }}
                          />
                          <span className="text-[13.5px] font-medium text-[#18181B] dark:text-[#F4F4F5]">
                            {layer.name}
                          </span>
                        </div>
                        <Switch
                          checked={layer.visible}
                          onChange={() => onToggleLayer(layer.id)}
                          label={`Toggle ${layer.name}`}
                        />
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {/* ==================== TAB 2: WORLD CALENDARS ==================== */}
          {tab === 'world' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-[#18181B] dark:text-white">
                    World Calendars
                  </h1>
                  <p className="text-[13px] text-[#71717A] dark:text-[#A1A1AA] mt-1">
                    Showing dates for {MONTH_NAMES[anchorDate.getMonth()]} {anchorDate.getDate()},{' '}
                    {anchorDate.getFullYear()}. Enabling a calendar also displays its own festivals and observances.
                  </p>
                </div>
                {enabledWorldCalendars.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onEnableAllWorldCalendars(false)}
                    className="text-[12.5px] font-medium text-[#71717A] hover:text-[#18181B] dark:hover:text-white cursor-pointer"
                  >
                    Clear selected ({enabledWorldCalendars.length})
                  </button>
                )}
              </div>

              {/* Primary & Header Secondary Calendar */}
              <div className="border-y border-[#ECECE9] dark:border-[#24242B] py-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="primary-calendar-select"
                    className="block text-[12.5px] font-medium text-[#18181B] dark:text-[#F4F4F5] mb-1.5"
                  >
                    Primary calendar
                  </label>
                  <select
                    id="primary-calendar-select"
                    value={primaryCalendar}
                    onChange={(e) => onSetPrimaryCalendar(e.target.value as WorldCalendarSystemId)}
                    className="w-full h-[34px] bg-white dark:bg-[#18181D] border border-[#DCDCD8] dark:border-[#2E2E36] rounded-md px-2.5 text-[12.5px] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#18181B]"
                  >
                    <option value="gregorian">Gregorian Calendar</option>
                    {WORLD_CALENDAR_GROUPS.map((grp) => (
                      <optgroup key={grp.id} label={grp.label}>
                        {WORLD_CALENDAR_SYSTEMS.filter(
                          (s) => s.group === grp.id && s.id !== 'gregorian'
                        ).map((sys) => (
                          <option key={sys.id} value={sys.id}>
                            {sys.name}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="subheader-calendar-select"
                    className="block text-[12.5px] font-medium text-[#18181B] dark:text-[#F4F4F5] mb-1.5"
                  >
                    Header subtitle
                  </label>
                  <select
                    id="subheader-calendar-select"
                    value={headerSubCalendar}
                    onChange={(e) =>
                      onSetHeaderSubCalendar(e.target.value as WorldCalendarSystemId | 'none')
                    }
                    className="w-full h-[34px] bg-white dark:bg-[#18181D] border border-[#DCDCD8] dark:border-[#2E2E36] rounded-md px-2.5 text-[12.5px] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#18181B]"
                  >
                    <option value="none">None</option>
                    {WORLD_CALENDAR_GROUPS.map((grp) => (
                      <optgroup key={grp.id} label={grp.label}>
                        {WORLD_CALENDAR_SYSTEMS.filter((s) => s.group === grp.id).map((sys) => (
                          <option key={sys.id} value={sys.id}>
                            {sys.name}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>
              </div>

              {/* Search & Region Filter */}
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={worldFilter}
                    onChange={(e) => setWorldFilter(e.target.value)}
                    placeholder={`Search ${WORLD_CALENDAR_SYSTEMS.length} calendars by name or region…`}
                    className="w-full h-[36px] bg-white dark:bg-[#18181D] border border-[#DCDCD8] dark:border-[#2E2E36] rounded-md pl-8 pr-3 text-[13px] text-[#18181B] dark:text-[#F4F4F5] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#18181B] dark:focus:border-[#A1A1AA]"
                  />
                </div>
                <select
                  value={worldGroupFilter}
                  onChange={(e) =>
                    setWorldGroupFilter(e.target.value as WorldCalendarGroupId | 'all')
                  }
                  aria-label="Filter by calendar category"
                  className="h-[36px] sm:w-[215px] bg-white dark:bg-[#18181D] border border-[#DCDCD8] dark:border-[#2E2E36] rounded-md px-2.5 text-[12.5px] text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:border-[#18181B]"
                >
                  <option value="all">All categories ({WORLD_CALENDAR_SYSTEMS.length})</option>
                  {WORLD_CALENDAR_GROUPS.map((grp) => {
                    const count = WORLD_CALENDAR_SYSTEMS.filter((s) => s.group === grp.id).length;
                    return (
                      <option key={grp.id} value={grp.id}>
                        {grp.label} ({count})
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Clean Flat List of World Calendars */}
              <div className="space-y-6">
                {WORLD_CALENDAR_GROUPS.map((grp) => {
                  const items = worldConversions.filter((c) => c.meta.group === grp.id);
                  if (items.length === 0) return null;
                  return (
                    <section key={grp.id}>
                      <h2 className="text-[12px] font-medium text-[#71717A] dark:text-[#A1A1AA] pb-2 border-b border-[#ECECE9] dark:border-[#24242B]">
                        {grp.label}
                      </h2>
                      <div className="divide-y divide-[#F2F2EF] dark:divide-[#202026]">
                        {items.map(({ meta, val }) => (
                          <div
                            key={meta.id}
                            className="py-3 flex items-center justify-between gap-4"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[13.5px] font-medium text-[#18181B] dark:text-[#F4F4F5] truncate">
                                  {meta.name}
                                </span>
                                <a
                                  href={meta.wikiUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title={`Learn about ${meta.name}`}
                                  className="text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-white shrink-0"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              </div>
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 text-[12px]">
                                <span
                                  className={`text-[#3F3F46] dark:text-[#D4D4D8] tabular-nums ${
                                    meta.id === 'gujarati-vikram' && gujaratiScript
                                      ? 'font-gujarati'
                                      : ''
                                  }`}
                                >
                                  {val.formatted}
                                </span>
                                <span className="text-[#D4D4D8] dark:text-[#3F3F46]">·</span>
                                <span className="text-[#71717A] dark:text-[#8E8E93]">
                                  {meta.region}
                                </span>
                                {meta.status !== 'Active' && (
                                  <>
                                    <span className="text-[#D4D4D8] dark:text-[#3F3F46]">·</span>
                                    <span className="text-[#8C8C88] dark:text-[#71717A]">
                                      {meta.status}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>

                            <Switch
                              checked={enabledSet.has(meta.id)}
                              onChange={() => onToggleWorldCalendar(meta.id)}
                              label={`Toggle ${meta.name}`}
                            />
                          </div>
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-[#ECECE9] dark:border-[#24242B]">
                <div className="text-[12px] font-medium text-[#71717A] mb-2">References</div>
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[12px]">
                  {MASTER_REFERENCE_LINKS.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-white hover:underline"
                    >
                      <span>{link.label}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 3: DISPLAY & WEATHER ==================== */}
          {tab === 'display' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-[#18181B] dark:text-white">
                  Display &amp; Weather
                </h1>
                <p className="text-[13px] text-[#71717A] dark:text-[#A1A1AA] mt-1">
                  Adjust theme, timezones, and weather forecast settings.
                </p>
              </div>

              {/* Theme Segmented Row */}
              <div className="border-t border-[#ECECE9] dark:border-[#24242B] pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-[13.5px] font-medium text-[#18181B] dark:text-[#F4F4F5]">
                    Theme
                  </div>
                  <div className="text-[12px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
                    Switch between light and dark workspace surfaces.
                  </div>
                </div>
                <div className="inline-flex p-0.5 rounded-md bg-[#F2F2EF] dark:bg-[#1C1C22] border border-[#E4E4E0] dark:border-[#2A2A32] self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => darkMode && onToggleDarkMode()}
                    className={`px-3 py-1 rounded-[5px] text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      !darkMode
                        ? 'bg-white text-[#18181B] shadow-2xs'
                        : 'text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5" />
                    <span>Light</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => !darkMode && onToggleDarkMode()}
                    className={`px-3 py-1 rounded-[5px] text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      darkMode
                        ? 'bg-[#2B2B34] text-white shadow-2xs'
                        : 'text-[#52525B] hover:text-[#18181B]'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" />
                    <span>Dark</span>
                  </button>
                </div>
              </div>

              {/* Timezones */}
              <section className="border-t border-[#ECECE9] dark:border-[#24242B] pt-5 space-y-4">
                <div>
                  <div className="text-[13.5px] font-medium text-[#18181B] dark:text-[#F4F4F5]">
                    Timezones
                  </div>
                  <div className="text-[12px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
                    Show a primary local column and optional secondary comparison timezone.
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12px] text-[#71717A] dark:text-[#A1A1AA] mb-1.5">
                      Primary timezone
                    </label>
                    <select
                      value={primaryTz.id}
                      onChange={(e) => {
                        const found = allTimezoneOptions.find((t) => t.id === e.target.value);
                        if (found) onSetPrimaryTz(found);
                      }}
                      className="w-full h-[34px] bg-white dark:bg-[#18181D] border border-[#DCDCD8] dark:border-[#2E2E36] rounded-md px-2.5 text-[12.5px] text-[#18181B] dark:text-[#F4F4F5]"
                    >
                      {allTimezoneOptions.map((tz) => (
                        <option key={tz.id} value={tz.id}>
                          {tz.abbr} — {tz.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[12px] text-[#71717A] dark:text-[#A1A1AA] mb-1.5">
                      Secondary timezone
                    </label>
                    <select
                      value={secondaryTz.id}
                      onChange={(e) => {
                        const found = allTimezoneOptions.find((t) => t.id === e.target.value);
                        if (found) onSetSecondaryTz(found);
                      }}
                      className="w-full h-[34px] bg-white dark:bg-[#18181D] border border-[#DCDCD8] dark:border-[#2E2E36] rounded-md px-2.5 text-[12.5px] text-[#18181B] dark:text-[#F4F4F5]"
                    >
                      {allTimezoneOptions.map((tz) => (
                        <option key={tz.id} value={tz.id}>
                          {tz.abbr} — {tz.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </section>

              {/* Weather */}
              <section className="border-t border-[#ECECE9] dark:border-[#24242B] pt-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[13.5px] font-medium text-[#18181B] dark:text-[#F4F4F5]">
                      Weather location &amp; alerts
                    </div>
                    <div className="text-[12px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
                      Used for daily forecasts and severe weather advisories.
                    </div>
                  </div>
                  <div className="inline-flex p-0.5 rounded-md bg-[#F2F2EF] dark:bg-[#1C1C22] border border-[#E4E4E0] dark:border-[#2A2A32] text-[12px] font-medium">
                    <button
                      type="button"
                      onClick={() => onSetWeatherUnits('METRIC')}
                      className={`px-2.5 py-1 rounded-[5px] cursor-pointer transition-colors ${
                        weatherUnits === 'METRIC'
                          ? 'bg-white dark:bg-[#2B2B34] text-[#18181B] dark:text-white shadow-2xs'
                          : 'text-[#71717A] hover:text-[#18181B] dark:hover:text-white'
                      }`}
                    >
                      °C
                    </button>
                    <button
                      type="button"
                      onClick={() => onSetWeatherUnits('IMPERIAL')}
                      className={`px-2.5 py-1 rounded-[5px] cursor-pointer transition-colors ${
                        weatherUnits === 'IMPERIAL'
                          ? 'bg-white dark:bg-[#2B2B34] text-[#18181B] dark:text-white shadow-2xs'
                          : 'text-[#71717A] hover:text-[#18181B] dark:hover:text-white'
                      }`}
                    >
                      °F
                    </button>
                  </div>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (cityDraft.trim()) onSetWeatherLocationQuery(cityDraft.trim());
                  }}
                  className="flex flex-col sm:flex-row gap-2"
                >
                  <input
                    type="text"
                    value={cityDraft}
                    onChange={(e) => setCityDraft(e.target.value)}
                    placeholder="City or region (e.g. London, Mumbai, New York)"
                    className="flex-1 h-[36px] bg-white dark:bg-[#18181D] border border-[#DCDCD8] dark:border-[#2E2E36] rounded-md px-3 text-[13px] text-[#18181B] dark:text-[#F4F4F5] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#18181B]"
                  />
                  <button
                    type="submit"
                    disabled={!cityDraft.trim()}
                    className="h-[36px] px-4 rounded-md bg-[#18181B] dark:bg-[#F4F4F5] hover:bg-[#27272A] dark:hover:bg-white disabled:opacity-40 text-white dark:text-[#111114] text-[13px] font-medium cursor-pointer shrink-0 transition-colors"
                  >
                    Save
                  </button>
                </form>

                <button
                  type="button"
                  onClick={onUseWeatherGeolocation}
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#52525B] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-white cursor-pointer"
                >
                  <LocateFixed className="w-3.5 h-3.5" />
                  <span>Use my current location</span>
                </button>
              </section>
            </div>
          )}

          {/* ==================== TAB 4: IMPORT & EXPORT (.ICS) ==================== */}
          {tab === 'sync' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-[#18181B] dark:text-white">
                  Import &amp; Export
                </h1>
                <p className="text-[13px] text-[#71717A] dark:text-[#A1A1AA] mt-1">
                  Move events in or out using standard iCalendar (.ics) files.
                </p>
              </div>

              <section className="border-t border-[#ECECE9] dark:border-[#24242B] pt-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[13.5px] font-medium text-[#18181B] dark:text-[#F4F4F5]">
                      Export .ics file
                    </div>
                    <div className="text-[12px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
                      Choose which calendars to include.
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-[12px] text-[#71717A]">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedExportLayers(new Set(exportableLayers.map((l) => l.id)))
                      }
                      className="hover:text-[#18181B] dark:hover:text-white cursor-pointer"
                    >
                      All
                    </button>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() => setSelectedExportLayers(new Set())}
                      className="hover:text-[#18181B] dark:hover:text-white cursor-pointer"
                    >
                      None
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {exportableLayers.map((layer) => {
                    const checked = selectedExportLayers.has(layer.id);
                    const theme = COLOR_THEMES[layer.color] || COLOR_THEMES.blue;
                    return (
                      <button
                        key={layer.id}
                        type="button"
                        onClick={() => {
                          setSelectedExportLayers((prev) => {
                            const next = new Set(prev);
                            if (next.has(layer.id)) next.delete(layer.id);
                            else next.add(layer.id);
                            return next;
                          });
                        }}
                        className={`px-2.5 py-1 rounded-md border text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                          checked
                            ? 'bg-[#F7F7F5] dark:bg-[#23232B] border-[#18181B] dark:border-[#F4F4F5] text-[#18181B] dark:text-white'
                            : 'bg-transparent border-[#DCDCD8] dark:border-[#2E2E36] text-[#71717A]'
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: layer.customHex || theme.dot }}
                        />
                        <span>{layer.name}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <span className="text-[12px] text-[#71717A] tabular-nums">
                    {selectedExportLayers.size === 0
                      ? 'Select at least one calendar'
                      : `${eventsToExport.length} event${eventsToExport.length === 1 ? '' : 's'} selected`}
                  </span>
                  <button
                    type="button"
                    disabled={selectedExportLayers.size === 0}
                    onClick={handleDownloadIcs}
                    className="h-[34px] px-3.5 rounded-md bg-[#18181B] dark:bg-[#F4F4F5] hover:bg-[#27272A] dark:hover:bg-white disabled:opacity-40 text-white dark:text-[#111114] text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {exportSuccess ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
                    <span>{exportSuccess ? 'Downloaded' : 'Download .ics'}</span>
                  </button>
                </div>
              </section>

              <section className="border-t border-[#ECECE9] dark:border-[#24242B] pt-5 space-y-3">
                <div>
                  <div className="text-[13.5px] font-medium text-[#18181B] dark:text-[#F4F4F5]">
                    Import .ics file
                  </div>
                  <div className="text-[12px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
                    Works with Apple Calendar, Google Calendar, and Outlook exports.
                  </div>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".ics,text/calendar"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-6 border border-dashed border-[#D4D4CF] dark:border-[#32323B] hover:border-[#18181B] dark:hover:border-[#A1A1AA] rounded-lg flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-[#71717A]" />
                  <span className="text-[13px] font-medium text-[#18181B] dark:text-[#F4F4F5]">
                    Choose a .ics file
                  </span>
                </button>

                {importStatus && (
                  <div
                    className={`p-2.5 rounded-md text-[12.5px] flex items-center gap-2 ${
                      importStatus.type === 'success'
                        ? 'bg-[#EDF7F0] dark:bg-emerald-950/50 text-[#1D6F42] dark:text-emerald-300'
                        : 'bg-[#FEF2F2] dark:bg-red-950/50 text-[#991B1B] dark:text-red-300'
                    }`}
                  >
                    {importStatus.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0" />
                    )}
                    <span>{importStatus.message}</span>
                  </div>
                )}
              </section>
            </div>
          )}

          {/* ==================== TAB 5: KEYBOARD SHORTCUTS ==================== */}
          {tab === 'shortcuts' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-[#18181B] dark:text-white">
                    Keyboard Shortcuts
                  </h1>
                  <p className="text-[13px] text-[#71717A] dark:text-[#A1A1AA] mt-1">
                    Move around the calendar without reaching for the mouse.
                  </p>
                </div>

                <div className="inline-flex p-0.5 rounded-md bg-[#F2F2EF] dark:bg-[#1C1C22] border border-[#E4E4E0] dark:border-[#2A2A32] text-[12px] font-medium">
                  <button
                    type="button"
                    onClick={() => setShortcutOs('mac')}
                    className={`px-2.5 py-1 rounded-[5px] cursor-pointer ${
                      shortcutOs === 'mac'
                        ? 'bg-white dark:bg-[#2B2B34] text-[#18181B] dark:text-white shadow-2xs'
                        : 'text-[#71717A]'
                    }`}
                  >
                    macOS
                  </button>
                  <button
                    type="button"
                    onClick={() => setShortcutOs('win')}
                    className={`px-2.5 py-1 rounded-[5px] cursor-pointer ${
                      shortcutOs === 'win'
                        ? 'bg-white dark:bg-[#2B2B34] text-[#18181B] dark:text-white shadow-2xs'
                        : 'text-[#71717A]'
                    }`}
                  >
                    Windows
                  </button>
                </div>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={shortcutFilter}
                  onChange={(e) => setShortcutFilter(e.target.value)}
                  placeholder="Filter shortcuts…"
                  className="w-full h-[36px] bg-white dark:bg-[#18181D] border border-[#DCDCD8] dark:border-[#2E2E36] rounded-md pl-8 pr-3 text-[13px] text-[#18181B] dark:text-[#F4F4F5] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#18181B]"
                />
              </div>

              <div className="space-y-6">
                {SHORTCUT_CATEGORIES.map((cat) => {
                  const filtered = cat.items.filter(
                    (item) =>
                      !shortcutFilter.trim() ||
                      item.desc.toLowerCase().includes(shortcutFilter.toLowerCase()) ||
                      item.keys.join(' ').toLowerCase().includes(shortcutFilter.toLowerCase())
                  );
                  if (filtered.length === 0) return null;
                  return (
                    <section key={cat.name}>
                      <h2 className="text-[12px] font-medium text-[#71717A] pb-2 border-b border-[#ECECE9] dark:border-[#24242B]">
                        {cat.name}
                      </h2>
                      <div className="divide-y divide-[#F2F2EF] dark:divide-[#202026]">
                        {filtered.map((item, idx) => (
                          <div
                            key={idx}
                            className="py-2.5 flex items-center justify-between gap-3 text-[13px]"
                          >
                            <span className="text-[#27272A] dark:text-[#E4E4E7]">{item.desc}</span>
                            <div className="flex items-center gap-1 shrink-0">
                              {item.keys.map((k, ki) =>
                                k === 'or' ? (
                                  <span key={ki} className="text-[11px] text-[#A1A1AA] px-0.5">
                                    or
                                  </span>
                                ) : (
                                  <kbd
                                    key={ki}
                                    className="px-1.5 py-0.5 text-[11px] font-mono bg-[#F7F7F5] dark:bg-[#1E1E26] border border-[#E2E2DE] dark:border-[#32323B] rounded text-[#18181B] dark:text-[#F4F4F5]"
                                  >
                                    {formatShortcutKey(k)}
                                  </kbd>
                                )
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==================== TAB 6: GOOGLE CALENDAR ==================== */}
          {tab === 'google' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-[#18181B] dark:text-white">
                  Google Calendar
                </h1>
                <p className="text-[13px] text-[#71717A] dark:text-[#A1A1AA] mt-1">
                  Link your Google account to sync events. Connected calendars stay unchecked until you turn them on.
                </p>
              </div>

              {googleError && (
                <div className="rounded-md bg-[#FEF2F2] dark:bg-red-950/60 border border-[#F5C2C7] dark:border-red-800/60 px-3 py-2 text-[12.5px] text-[#991B1B] dark:text-red-300">
                  {googleError}
                </div>
              )}

              <div className="border-t border-[#ECECE9] dark:border-[#24242B] pt-5">
                {!googleUser ? (
                  <div className="max-w-[260px]">
                    <GoogleSignInButton onClick={onGoogleSignIn} disabled={googleSyncing} />
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#ECECE9] dark:border-[#24242B]">
                      <div className="flex items-center gap-3 min-w-0">
                        {googleUser.photoURL ? (
                          <img
                            src={googleUser.photoURL}
                            alt={googleUser.displayName || 'Google account'}
                            referrerPolicy="no-referrer"
                            className="w-9 h-9 rounded-full shrink-0"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-[#18181B] dark:bg-[#F4F4F5] text-white dark:text-[#111114] text-[13px] font-semibold flex items-center justify-center shrink-0">
                            {(googleUser.email || 'G')[0].toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium text-[#18181B] dark:text-[#F4F4F5] truncate">
                            {googleUser.displayName || 'Google Account'}
                          </div>
                          <div className="text-[12px] text-[#71717A] truncate">
                            {googleUser.email}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={onGoogleSync}
                          disabled={googleSyncing}
                          className="h-[32px] px-3 rounded-md border border-[#DCDCD8] dark:border-[#2E2E36] text-[12.5px] font-medium text-[#18181B] dark:text-[#F4F4F5] hover:bg-[#F7F7F5] dark:hover:bg-[#1E1E24] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${googleSyncing ? 'animate-spin' : ''}`} />
                          <span>{googleSyncing ? 'Syncing' : 'Sync'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={onGoogleLogout}
                          className="h-[32px] px-3 rounded-md border border-[#DCDCD8] dark:border-[#2E2E36] text-[12.5px] font-medium text-[#71717A] hover:text-[#991B1B] hover:border-[#F5C2C7] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Disconnect</span>
                        </button>
                      </div>
                    </div>

                    <div>
                      <div className="text-[12px] font-medium text-[#71717A] pb-2 border-b border-[#ECECE9] dark:border-[#24242B]">
                        Google calendars
                      </div>
                      {googleLayers.length === 0 ? (
                        <p className="text-[12.5px] text-[#71717A] py-3">
                          No Google calendars loaded yet. Click Sync to refresh.
                        </p>
                      ) : (
                        <div className="divide-y divide-[#F2F2EF] dark:divide-[#202026]">
                          {googleLayers.map((cal) => {
                            const theme = COLOR_THEMES[cal.color] || COLOR_THEMES.blue;
                            return (
                              <div key={cal.id} className="py-3 flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                  <span
                                    className="w-2.5 h-2.5 rounded-full shrink-0"
                                    style={{ backgroundColor: cal.customHex || theme.dot }}
                                  />
                                  <span className="text-[13.5px] font-medium text-[#18181B] dark:text-[#F4F4F5] truncate">
                                    {cal.name}
                                  </span>
                                </div>
                                <Switch
                                  checked={cal.visible}
                                  onChange={() => onToggleLayer(cal.id)}
                                  label={`Toggle ${cal.name}`}
                                />
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== TAB 7: NOTIFICATIONS ==================== */}
          {tab === 'notifications' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-[#18181B] dark:text-white">
                  Notifications
                </h1>
                <p className="text-[13px] text-[#71717A] dark:text-[#A1A1AA] mt-1">
                  Get a gentle browser or desktop alert before timed events begin.
                </p>
              </div>

              <div className="border-t border-[#ECECE9] dark:border-[#24242B] divide-y divide-[#F2F2EF] dark:divide-[#202026]">
                <div className="py-4 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-[13.5px] font-medium text-[#18181B] dark:text-[#F4F4F5]">
                      Device reminders
                    </div>
                    <div className="text-[12px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
                      Browser status:{' '}
                      {typeof window === 'undefined' || !('Notification' in window)
                        ? 'Unavailable'
                        : Notification.permission === 'granted'
                        ? 'Allowed'
                        : Notification.permission === 'denied'
                        ? 'Blocked in browser settings'
                        : 'Not requested'}
                    </div>
                  </div>
                  <Switch
                    checked={notificationsEnabled}
                    onChange={() => onToggleNotifications?.()}
                    label="Enable device reminders"
                  />
                </div>

                <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-[13.5px] font-medium text-[#18181B] dark:text-[#F4F4F5]">
                      Reminder lead time
                    </div>
                    <div className="text-[12px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
                      How early to notify before an event starts.
                    </div>
                  </div>
                  <select
                    value={notificationLeadMinutes}
                    onChange={(e) => onSetNotificationLeadMinutes?.(Number(e.target.value))}
                    className="h-[34px] sm:w-[190px] px-2.5 rounded-md border border-[#DCDCD8] dark:border-[#2E2E36] bg-white dark:bg-[#18181D] text-[12.5px] text-[#18181B] dark:text-[#F4F4F5]"
                  >
                    <option value={0}>At start time</option>
                    <option value={5}>5 minutes before</option>
                    <option value={10}>10 minutes before</option>
                    <option value={15}>15 minutes before</option>
                    <option value={30}>30 minutes before</option>
                    <option value={60}>1 hour before</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSendTestNotification?.()}
                className="h-[34px] px-3.5 rounded-md border border-[#DCDCD8] dark:border-[#2E2E36] hover:bg-[#F7F7F5] dark:hover:bg-[#1E1E24] text-[12.5px] font-medium text-[#18181B] dark:text-[#F4F4F5] inline-flex items-center gap-2 cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>Send test notification</span>
              </button>
            </div>
          )}

          {/* ==================== TAB 8: APPS ==================== */}
          {tab === 'apps' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-[#18181B] dark:text-white">
                  Desktop &amp; Mobile
                </h1>
                <p className="text-[13px] text-[#71717A] dark:text-[#A1A1AA] mt-1">
                  Install Calander.Q as a standalone offline app on your computer or phone.
                </p>
              </div>

              <div className="border-t border-[#ECECE9] dark:border-[#24242B] divide-y divide-[#F2F2EF] dark:divide-[#202026]">
                <div className="py-4 flex items-start gap-3.5">
                  <Monitor className="w-4 h-4 mt-0.5 text-[#52525B] dark:text-[#A1A1AA] shrink-0" />
                  <div>
                    <div className="text-[13.5px] font-medium text-[#18181B] dark:text-[#F4F4F5]">
                      macOS, Windows &amp; Linux
                    </div>
                    <p className="text-[12.5px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
                      Runs in its own clean desktop window with local storage and offline support.
                    </p>
                  </div>
                </div>
                <div className="py-4 flex items-start gap-3.5">
                  <Smartphone className="w-4 h-4 mt-0.5 text-[#52525B] dark:text-[#A1A1AA] shrink-0" />
                  <div>
                    <div className="text-[13.5px] font-medium text-[#18181B] dark:text-[#F4F4F5]">
                      iOS &amp; Android
                    </div>
                    <p className="text-[12.5px] text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
                      Add directly to your home screen for quick full-screen access.
                    </p>
                  </div>
                </div>
              </div>

              {onOpenDownloadHub && (
                <button
                  type="button"
                  onClick={() => onOpenDownloadHub()}
                  className="h-[36px] px-4 rounded-md bg-[#18181B] dark:bg-[#F4F4F5] hover:bg-[#27272A] dark:hover:bg-white text-white dark:text-[#111114] text-[13px] font-medium inline-flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Open Download Hub</span>
                </button>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
