import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { HOLIDAY_REGIONS, HolidayRegionCode } from '../../utils/deviceUtils';
import { TOOLS_BY_SLUG } from '../../services/tools/toolsRegistry';
import {
  COUNTRY_SUBREGIONS,
  HolidayCategoryFilter,
  getHolidaysForTool,
  getUpcomingHolidays,
} from '../../services/tools/holidayToolService';
import { PublicToolsNavigationProps, ToolLayout } from '../../components/tools/ToolLayout';

const AVAILABLE_YEARS = [2025, 2026, 2027];

const CATEGORY_TABS: Array<{ id: HolidayCategoryFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'public', label: 'Public & National' },
  { id: 'religious', label: 'Religious' },
  { id: 'cultural', label: 'Cultural Festivals' },
  { id: 'international', label: 'International' },
];

export const HolidayFinderPage: React.FC<PublicToolsNavigationProps> = (navProps) => {
  const { darkMode, onNavigateTool } = navProps;
  const tool = TOOLS_BY_SLUG['holiday-finder'];

  const [country, setCountry] = useState<HolidayRegionCode>('IN');
  const [subregion, setSubregion] = useState<string>(COUNTRY_SUBREGIONS.IN[0]);
  const [year, setYear] = useState<number>(() => {
    const y = new Date().getFullYear();
    return AVAILABLE_YEARS.includes(y) ? y : 2026;
  });
  const [category, setCategory] = useState<HolidayCategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const subregions = COUNTRY_SUBREGIONS[country] || ['All Regions'];

  const handleCountryChange = (next: HolidayRegionCode) => {
    setCountry(next);
    setSubregion((COUNTRY_SUBREGIONS[next] && COUNTRY_SUBREGIONS[next][0]) || '');
  };

  const holidays = useMemo(
    () => getHolidaysForTool(year, country, subregion, category, searchQuery),
    [year, country, subregion, category, searchQuery]
  );

  const upcoming = useMemo(() => getUpcomingHolidays(holidays, new Date(), 4), [holidays]);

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
      <div className="space-y-6">
        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label htmlFor="hf-country" className={labelClass}>
              Country / region
            </label>
            <select
              id="hf-country"
              value={country}
              onChange={(e) => handleCountryChange(e.target.value as HolidayRegionCode)}
              className={inputClass}
            >
              {HOLIDAY_REGIONS.map((r) => (
                <option key={r.code} value={r.code}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="hf-sub" className={labelClass}>
              State / territory
            </label>
            <select
              id="hf-sub"
              value={subregion}
              onChange={(e) => setSubregion(e.target.value)}
              className={inputClass}
            >
              {subregions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="hf-year" className={labelClass}>
              Year
            </label>
            <select
              id="hf-year"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className={inputClass}
            >
              {AVAILABLE_YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="hf-search" className={labelClass}>
              Keyword search
            </label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none" />
              <input
                id="hf-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Diwali, Eid, Easter, Nowruz..."
                className={`${inputClass} pl-9 pr-8`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear holiday search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Category Filter Bar */}
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORY_TABS.map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg border text-[13px] font-medium transition-colors cursor-pointer ${
                  active
                    ? darkMode
                      ? 'bg-white text-neutral-950 border-white'
                      : 'bg-neutral-900 text-white border-neutral-900'
                    : darkMode
                    ? 'bg-[#16161B] text-neutral-300 border-white/[0.1] hover:border-white/[0.25]'
                    : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-300'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Upcoming strip */}
        {upcoming.length > 0 && !searchQuery && (
          <div>
            <div
              className={`text-[12px] font-medium uppercase tracking-[0.06em] mb-2.5 ${
                darkMode ? 'text-neutral-400' : 'text-neutral-500'
              }`}
            >
              Upcoming holidays &amp; observances
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {upcoming.map((item) => (
                <div
                  key={`up-${item.id}`}
                  className={`rounded-xl border p-3.5 ${
                    darkMode
                      ? 'bg-[#141418] border-white/[0.09]'
                      : 'bg-neutral-50 border-neutral-200'
                  }`}
                >
                  <div className="text-[11.5px] font-mono opacity-70">
                    {item.date} · {item.weekday.slice(0, 3)}
                  </div>
                  <div className="text-[14px] font-semibold mt-1 leading-snug">{item.title}</div>
                  <div className="text-[11.5px] opacity-65 mt-1 truncate">{item.categoryLabel}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Full results table */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <span className={`text-[13px] font-medium ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>
              Showing {holidays.length} {holidays.length === 1 ? 'observance' : 'observances'} in {year}
            </span>
          </div>

          {holidays.length === 0 ? (
            <div
              className={`rounded-xl border p-8 text-center text-[14px] ${
                darkMode
                  ? 'bg-[#141418] border-white/[0.08] text-neutral-400'
                  : 'bg-neutral-50 border-neutral-200 text-neutral-600'
              }`}
            >
              No matching holidays or festivals found for these filters.
            </div>
          ) : (
            <div
              className={`rounded-xl border divide-y ${
                darkMode
                  ? 'bg-[#121216] border-white/[0.09] divide-white/[0.07]'
                  : 'bg-white border-neutral-200 divide-neutral-100'
              }`}
            >
              {holidays.map((item) => (
                <div
                  key={item.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[12.5px] font-medium opacity-75">
                        {item.date}
                      </span>
                      <span className="text-[12px] opacity-60">{item.weekday}</span>
                      <span
                        className={`text-[11px] font-medium px-2 py-0.5 rounded border ${
                          darkMode
                            ? 'bg-white/[0.04] border-white/[0.1] text-neutral-300'
                            : 'bg-neutral-50 border-neutral-200 text-neutral-700'
                        }`}
                      >
                        {item.categoryLabel}
                      </span>
                      {item.observational && (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400">
                          Observational (±1d)
                        </span>
                      )}
                    </div>

                    <h3
                      className={`text-[15px] font-semibold mt-1 ${
                        darkMode ? 'text-white' : 'text-neutral-900'
                      }`}
                    >
                      {item.title}
                    </h3>
                    <p
                      className={`text-[13px] mt-0.5 leading-relaxed ${
                        darkMode ? 'text-neutral-400' : 'text-neutral-600'
                      }`}
                    >
                      {item.description}
                    </p>
                  </div>

                  <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
                    <span className="text-[12px] opacity-65">{item.applicability}</span>
                    {item.calendarSystemId && item.calendarSystemName && (
                      <button
                        type="button"
                        onClick={() =>
                          onNavigateTool(`/tools/date-converter?system=${item.calendarSystemId}`)
                        }
                        className={`inline-flex items-center gap-1 text-[12px] font-medium transition-colors cursor-pointer ${
                          darkMode
                            ? 'text-neutral-300 hover:text-white'
                            : 'text-neutral-700 hover:text-[#B91C1C]'
                        }`}
                      >
                        <span>{item.calendarSystemName}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
};
