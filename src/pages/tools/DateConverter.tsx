import React, { useMemo, useState } from 'react';
import { AlertCircle, Search } from 'lucide-react';
import { WorldCalendarSystemId } from '../../types/calendar';
import {
  WORLD_CALENDAR_GROUPS,
  WORLD_CALENDAR_SYSTEMS,
  convertToWorldCalendar,
} from '../../data/worldCalendars';
import { TOOLS_BY_SLUG } from '../../services/tools/toolsRegistry';
import {
  formatISODate,
  formatReadableDate,
  getCalendarConversionNote,
  parseISODateStrict,
  reverseFindGregorianDate,
} from '../../services/tools/dateService';
import { PublicToolsNavigationProps, ToolLayout } from '../../components/tools/ToolLayout';
import { CalculatorResult } from '../../components/tools/CalculatorResult';

const FEATURED_COMPARE_SYSTEMS: WorldCalendarSystemId[] = [
  'hindu-purnimanta',
  'vikram-samvat',
  'gujarati-vikram',
  'indian-saka',
  'islamic-hijri',
  'hebrew',
  'chinese',
  'solar-hijri',
  'ethiopian',
  'julian',
  'tamil',
  'bengali',
];

function getInitialSystemFromUrl(): WorldCalendarSystemId {
  if (typeof window !== 'undefined') {
    const param = new URLSearchParams(window.location.search).get('system') as WorldCalendarSystemId | null;
    if (param && WORLD_CALENDAR_SYSTEMS.some((s) => s.id === param)) {
      return param;
    }
  }
  return 'hindu-purnimanta';
}

export const DateConverterPage: React.FC<PublicToolsNavigationProps> = (navProps) => {
  const { darkMode } = navProps;
  const tool = TOOLS_BY_SLUG['date-converter'];

  const [mode, setMode] = useState<'forward' | 'reverse'>('forward');
  const [gregDateStr, setGregDateStr] = useState<string>(() => formatISODate(new Date()));
  const [selectedSystem, setSelectedSystem] = useState<WorldCalendarSystemId>(getInitialSystemFromUrl);
  const [systemSearch, setSystemSearch] = useState('');

  // Reverse mode state
  const [reverseSystem, setReverseSystem] = useState<WorldCalendarSystemId>('islamic-hijri');
  const [reverseQuery, setReverseQuery] = useState('1 Ramadan');
  const [reverseApproxYear, setReverseApproxYear] = useState<number>(new Date().getFullYear());

  const parsedDate = useMemo(() => parseISODateStrict(gregDateStr), [gregDateStr]);

  const filteredSystems = useMemo(() => {
    const q = systemSearch.trim().toLowerCase();
    if (!q) return WORLD_CALENDAR_SYSTEMS;
    return WORLD_CALENDAR_SYSTEMS.filter((s) =>
      `${s.name} ${s.region} ${s.group} ${s.status}`.toLowerCase().includes(q)
    );
  }, [systemSearch]);

  const primaryConversion = useMemo(() => {
    if (!parsedDate) return null;
    return convertToWorldCalendar(parsedDate, selectedSystem, false);
  }, [parsedDate, selectedSystem]);

  const primaryMeta = useMemo(
    () => WORLD_CALENDAR_SYSTEMS.find((s) => s.id === selectedSystem) || WORLD_CALENDAR_SYSTEMS[0],
    [selectedSystem]
  );

  const primaryNote = useMemo(() => getCalendarConversionNote(selectedSystem), [selectedSystem]);

  const multiCalendarGrid = useMemo(() => {
    if (!parsedDate) return [];
    return FEATURED_COMPARE_SYSTEMS.map((id) => {
      const meta = WORLD_CALENDAR_SYSTEMS.find((s) => s.id === id);
      const conv = convertToWorldCalendar(parsedDate, id, false);
      return { id, meta, conv };
    }).filter((row) => row.meta);
  }, [parsedDate]);

  const reverseMatches = useMemo(() => {
    if (mode !== 'reverse') return [];
    return reverseFindGregorianDate(reverseSystem, reverseQuery, reverseApproxYear);
  }, [mode, reverseSystem, reverseQuery, reverseApproxYear]);

  const inputClass = `w-full px-3.5 py-2.5 rounded-lg border text-[14px] outline-none transition-colors ${
    darkMode
      ? 'bg-[#16161B] border-white/[0.12] text-white focus:border-white/[0.3]'
      : 'bg-white border-neutral-200 text-neutral-900 focus:border-neutral-400'
  }`;

  const labelClass = `block text-[12.5px] font-medium mb-1.5 ${
    darkMode ? 'text-neutral-300' : 'text-neutral-700'
  }`;

  return (
    <ToolLayout tool={tool} {...navProps}>
      {/* Mode switcher */}
      <div
        className={`inline-flex p-1 rounded-xl border mb-6 ${
          darkMode
            ? 'bg-[#17171C] border-white/[0.1]'
            : 'bg-neutral-100/90 border-neutral-200/80'
        }`}
      >
        <button
          type="button"
          onClick={() => setMode('forward')}
          className={`px-4 py-1.5 rounded-lg text-[13.5px] font-medium transition-colors cursor-pointer ${
            mode === 'forward'
              ? darkMode
                ? 'bg-white text-neutral-950'
                : 'bg-white text-neutral-950 shadow-2xs'
              : darkMode
              ? 'text-neutral-400 hover:text-white'
              : 'text-neutral-600 hover:text-neutral-900'
          }`}
        >
          Gregorian → World Calendars ({WORLD_CALENDAR_SYSTEMS.length})
        </button>
        <button
          type="button"
          onClick={() => setMode('reverse')}
          className={`px-4 py-1.5 rounded-lg text-[13.5px] font-medium transition-colors cursor-pointer ${
            mode === 'reverse'
              ? darkMode
                ? 'bg-white text-neutral-950'
                : 'bg-white text-neutral-950 shadow-2xs'
              : darkMode
              ? 'text-neutral-400 hover:text-white'
              : 'text-neutral-600 hover:text-neutral-900'
          }`}
        >
          Reverse Lookup → Gregorian
        </button>
      </div>

      {mode === 'forward' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="conv-date" className={labelClass}>
                Gregorian date
              </label>
              <input
                id="conv-date"
                type="date"
                value={gregDateStr}
                onChange={(e) => setGregDateStr(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="conv-filter" className={labelClass}>
                Filter calendar systems
              </label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none" />
                <input
                  id="conv-filter"
                  type="text"
                  value={systemSearch}
                  onChange={(e) => setSystemSearch(e.target.value)}
                  placeholder="Search Hindu, Hijri, Hebrew, Mayan..."
                  className={`${inputClass} pl-9`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="conv-target" className={labelClass}>
                Target calendar system
              </label>
              <select
                id="conv-target"
                value={selectedSystem}
                onChange={(e) => setSelectedSystem(e.target.value as WorldCalendarSystemId)}
                className={inputClass}
              >
                {WORLD_CALENDAR_GROUPS.map((group) => {
                  const items = filteredSystems.filter((s) => s.group === group.id);
                  if (items.length === 0) return null;
                  return (
                    <optgroup key={group.id} label={group.label}>
                      {items.map((sys) => (
                        <option key={sys.id} value={sys.id}>
                          {sys.name} ({sys.region})
                        </option>
                      ))}
                    </optgroup>
                  );
                })}
              </select>
            </div>
          </div>

          {!parsedDate || !primaryConversion ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-[13.5px] text-red-500">
              Enter a valid Gregorian date (YYYY-MM-DD).
            </div>
          ) : (
            <>
              <CalculatorResult
                title={`${primaryMeta.name} · ${primaryMeta.region}`}
                primaryValue={primaryConversion.formatted}
                subtitle={`Original Gregorian date: ${formatReadableDate(parsedDate)} · ${primaryConversion.detail}`}
                copyText={`${formatReadableDate(parsedDate)} = ${primaryConversion.formatted} (${primaryMeta.name})`}
                onReset={() => {
                  setGregDateStr(formatISODate(new Date()));
                  setSelectedSystem('hindu-purnimanta');
                  setSystemSearch('');
                }}
                darkMode={darkMode}
              >
                <div
                  className={`flex items-start gap-2.5 text-[13px] leading-[1.5] ${
                    primaryNote.isObservational
                      ? darkMode
                        ? 'text-amber-300/90'
                        : 'text-amber-800'
                      : darkMode
                      ? 'text-neutral-400'
                      : 'text-neutral-600'
                  }`}
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{primaryNote.note}</span>
                </div>
              </CalculatorResult>

              {/* Multi-calendar comparison grid */}
              <div>
                <h3
                  className={`text-[14.5px] font-semibold mb-3 ${
                    darkMode ? 'text-white' : 'text-neutral-900'
                  }`}
                >
                  Same date across major world calendars
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {multiCalendarGrid.map(({ id, meta, conv }) => {
                    const isSelected = id === selectedSystem;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSelectedSystem(id)}
                        className={`text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${
                          isSelected
                            ? darkMode
                              ? 'bg-white/[0.08] border-white/[0.3]'
                              : 'bg-neutral-100 border-neutral-400'
                            : darkMode
                            ? 'bg-[#141418] border-white/[0.08] hover:border-white/[0.2]'
                            : 'bg-white border-neutral-200 hover:border-neutral-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span
                            className={`text-[12px] font-medium ${
                              darkMode ? 'text-neutral-400' : 'text-neutral-500'
                            }`}
                          >
                            {meta?.name}
                          </span>
                          <span
                            className={`text-[10.5px] font-medium shrink-0 ${
                              darkMode ? 'text-neutral-500' : 'text-neutral-400'
                            }`}
                          >
                            {meta?.status}
                          </span>
                        </div>
                        <div
                          className={`text-[14px] font-semibold leading-snug ${
                            darkMode ? 'text-white' : 'text-neutral-900'
                          }`}
                        >
                          {conv.formatted}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="rev-sys" className={labelClass}>
                Source calendar system
              </label>
              <select
                id="rev-sys"
                value={reverseSystem}
                onChange={(e) => setReverseSystem(e.target.value as WorldCalendarSystemId)}
                className={inputClass}
              >
                {WORLD_CALENDAR_GROUPS.map((group) => {
                  const items = WORLD_CALENDAR_SYSTEMS.filter((s) => s.group === group.id);
                  return (
                    <optgroup key={group.id} label={group.label}>
                      {items.map((sys) => (
                        <option key={sys.id} value={sys.id}>
                          {sys.name}
                        </option>
                      ))}
                    </optgroup>
                  );
                })}
              </select>
            </div>

            <div>
              <label htmlFor="rev-phrase" className={labelClass}>
                Date or month phrase in source calendar
              </label>
              <input
                id="rev-phrase"
                type="text"
                value={reverseQuery}
                onChange={(e) => setReverseQuery(e.target.value)}
                placeholder="e.g. 1 Ramadan, 15 Nisan, 1 Farvardin"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="rev-yr" className={labelClass}>
                Approximate Gregorian year (±1 yr)
              </label>
              <input
                id="rev-yr"
                type="number"
                min={1900}
                max={2100}
                value={reverseApproxYear}
                onChange={(e) => setReverseApproxYear(Number(e.target.value) || 2026)}
                className={`${inputClass} tabular-nums`}
              />
            </div>
          </div>

          <div
            className={`rounded-xl border p-5 ${
              darkMode
                ? 'bg-[#141418] border-white/[0.1]'
                : 'bg-neutral-50 border-neutral-200'
            }`}
          >
            <div
              className={`text-[12px] font-medium uppercase tracking-[0.06em] mb-3 ${
                darkMode ? 'text-neutral-400' : 'text-neutral-500'
              }`}
            >
              Matching Gregorian dates ({reverseMatches.length})
            </div>

            {reverseMatches.length === 0 ? (
              <p className={`text-[13.5px] ${darkMode ? 'text-neutral-400' : 'text-neutral-600'}`}>
                No exact matches found around {reverseApproxYear}. Try a shorter phrase such as a month name and day number (for example: &ldquo;1 Ramadan&rdquo;, &ldquo;15 Nisan&rdquo;, or &ldquo;Chaitra&rdquo;).
              </p>
            ) : (
              <div className="divide-y divide-neutral-200/60 dark:divide-white/[0.08]">
                {reverseMatches.map((m) => (
                  <div
                    key={m.isoDate}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <div
                        className={`text-[15px] font-semibold ${
                          darkMode ? 'text-white' : 'text-neutral-900'
                        }`}
                      >
                        {formatReadableDate(m.gregorianDate)}
                      </div>
                      <div
                        className={`text-[13px] ${
                          darkMode ? 'text-neutral-400' : 'text-neutral-600'
                        }`}
                      >
                        {m.formatted} · {m.detail}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setGregDateStr(m.isoDate);
                        setSelectedSystem(reverseSystem);
                        setMode('forward');
                      }}
                      className={`px-3 py-1.5 rounded-lg text-[12.5px] font-medium border self-start sm:self-center cursor-pointer ${
                        darkMode
                          ? 'border-white/[0.15] text-neutral-200 hover:bg-white/[0.08]'
                          : 'border-neutral-300 text-neutral-700 hover:bg-white'
                      }`}
                    >
                      Inspect date
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </ToolLayout>
  );
};
