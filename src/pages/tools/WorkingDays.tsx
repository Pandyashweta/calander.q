import React, { useMemo, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { HOLIDAY_REGIONS } from '../../utils/deviceUtils';
import { TOOLS_BY_SLUG } from '../../services/tools/toolsRegistry';
import { calculateWorkingDays, formatISODate } from '../../services/tools/dateService';
import { PublicToolsNavigationProps, ToolLayout } from '../../components/tools/ToolLayout';
import { CalculatorResult, ResultStatGrid } from '../../components/tools/CalculatorResult';

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const defaultStart = () => formatISODate(new Date());
const defaultEnd = () => {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return formatISODate(d);
};

export const WorkingDaysPage: React.FC<PublicToolsNavigationProps> = (navProps) => {
  const { darkMode } = navProps;
  const tool = TOOLS_BY_SLUG['working-days'];

  const [startDate, setStartDate] = useState<string>(defaultStart);
  const [endDate, setEndDate] = useState<string>(defaultEnd);
  const [workingWeekdays, setWorkingWeekdays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [regionCode, setRegionCode] = useState<string>('IN');
  const [customDates, setCustomDates] = useState<string[]>([]);
  const [customDraft, setCustomDraft] = useState<string>('');

  const result = useMemo(
    () => calculateWorkingDays(startDate, endDate, workingWeekdays, regionCode, customDates),
    [startDate, endDate, workingWeekdays, regionCode, customDates]
  );

  const toggleDay = (idx: number) => {
    setWorkingWeekdays((prev) =>
      prev.includes(idx) ? prev.filter((d) => d !== idx) : [...prev, idx].sort((a, b) => a - b)
    );
  };

  const addCustomDate = () => {
    if (!customDraft || customDates.includes(customDraft)) return;
    setCustomDates((prev) => [...prev, customDraft].sort());
    setCustomDraft('');
  };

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
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="wd-start" className={labelClass}>
              Start date (inclusive)
            </label>
            <input
              id="wd-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="wd-end" className={labelClass}>
              End date (inclusive)
            </label>
            <input
              id="wd-end"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="wd-region" className={labelClass}>
              Exclude regional public holidays
            </label>
            <select
              id="wd-region"
              value={regionCode}
              onChange={(e) => setRegionCode(e.target.value)}
              className={inputClass}
            >
              <option value="NONE">Do not exclude public holidays</option>
              {HOLIDAY_REGIONS.map((r) => (
                <option key={r.code} value={r.code}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Workweek selector + custom holidays */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className={labelClass.replace('mb-1.5', '')}>Working days of the week</span>
              <div className="flex gap-2 text-[11.5px]">
                <button
                  type="button"
                  onClick={() => setWorkingWeekdays([1, 2, 3, 4, 5])}
                  className={`underline cursor-pointer ${
                    darkMode ? 'text-neutral-400 hover:text-white' : 'text-neutral-500 hover:text-neutral-900'
                  }`}
                >
                  Mon–Fri
                </button>
                <button
                  type="button"
                  onClick={() => setWorkingWeekdays([0, 1, 2, 3, 4])}
                  className={`underline cursor-pointer ${
                    darkMode ? 'text-neutral-400 hover:text-white' : 'text-neutral-500 hover:text-neutral-900'
                  }`}
                >
                  Sun–Thu
                </button>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {DAY_LABELS.map((day, idx) => {
                const active = workingWeekdays.includes(idx);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(idx)}
                    className={`py-2 rounded-lg border text-[12.5px] font-medium transition-colors cursor-pointer ${
                      active
                        ? darkMode
                          ? 'bg-white text-neutral-950 border-white'
                          : 'bg-neutral-900 text-white border-neutral-900'
                        : darkMode
                        ? 'bg-[#16161B] text-neutral-400 border-white/[0.1]'
                        : 'bg-white text-neutral-500 border-neutral-200'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="wd-custom" className={labelClass}>
              Add custom excluded holiday dates
            </label>
            <div className="flex gap-2">
              <input
                id="wd-custom"
                type="date"
                value={customDraft}
                onChange={(e) => setCustomDraft(e.target.value)}
                className={inputClass}
              />
              <button
                type="button"
                onClick={addCustomDate}
                className={`px-3.5 rounded-lg border inline-flex items-center gap-1 text-[13px] font-medium shrink-0 cursor-pointer ${
                  darkMode
                    ? 'bg-white/[0.06] border-white/[0.14] text-white hover:bg-white/[0.12]'
                    : 'bg-neutral-100 border-neutral-200 text-neutral-800 hover:bg-neutral-200'
                }`}
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>
            {customDates.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {customDates.map((d) => (
                  <span
                    key={d}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] border tabular-nums ${
                      darkMode
                        ? 'bg-[#16161B] border-white/[0.12] text-neutral-200'
                        : 'bg-neutral-50 border-neutral-200 text-neutral-800'
                    }`}
                  >
                    {d}
                    <button
                      type="button"
                      onClick={() => setCustomDates((prev) => prev.filter((x) => x !== d))}
                      aria-label={`Remove ${d}`}
                      className="cursor-pointer opacity-70 hover:opacity-100"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {'error' in result ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-[13.5px] text-red-500">
            {result.error}
          </div>
        ) : (
          <CalculatorResult
            title="Business & working days"
            primaryValue={`${result.workingDays.toLocaleString()} working ${
              result.workingDays === 1 ? 'day' : 'days'
            }`}
            subtitle={`Out of ${result.totalCalendarDays.toLocaleString()} calendar days (${result.weekendDays} non-working days, ${result.excludedHolidayCount} excluded holidays)`}
            copyText={`${result.workingDays} working days between ${startDate} and ${endDate} (${result.weekendDays} weekend/off days, ${result.excludedHolidayCount} excluded holidays)`}
            onReset={() => {
              setStartDate(defaultStart());
              setEndDate(defaultEnd());
              setWorkingWeekdays([1, 2, 3, 4, 5]);
              setRegionCode('IN');
              setCustomDates([]);
            }}
            darkMode={darkMode}
          >
            <div className="space-y-4">
              <ResultStatGrid
                darkMode={darkMode}
                items={[
                  { label: 'Total calendar days', value: result.totalCalendarDays.toLocaleString() },
                  { label: 'Working days', value: result.workingDays.toLocaleString() },
                  { label: 'Non-working days', value: result.weekendDays.toLocaleString() },
                  {
                    label: 'Excluded holidays',
                    value: result.excludedHolidayCount.toLocaleString(),
                    hint:
                      result.holidaysOnWeekendsCount > 0
                        ? `+${result.holidaysOnWeekendsCount} on weekends`
                        : undefined,
                  },
                ]}
              />

              {result.excludedHolidays.length > 0 && (
                <div>
                  <div
                    className={`text-[12.5px] font-medium mb-2 ${
                      darkMode ? 'text-neutral-300' : 'text-neutral-700'
                    }`}
                  >
                    Excluded holidays falling on workdays
                  </div>
                  <div
                    className={`rounded-lg border divide-y text-[13px] ${
                      darkMode
                        ? 'bg-[#101014] border-white/[0.08] divide-white/[0.06]'
                        : 'bg-white border-neutral-200 divide-neutral-100'
                    }`}
                  >
                    {result.excludedHolidays.map((h) => (
                      <div
                        key={`${h.date}-${h.name}`}
                        className="px-3.5 py-2 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-mono text-[12px] opacity-75 shrink-0">
                            {h.date}
                          </span>
                          <span className="font-medium truncate">{h.name}</span>
                        </div>
                        <span className="text-[12px] opacity-65 shrink-0">{h.weekday}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CalculatorResult>
        )}
      </div>
    </ToolLayout>
  );
};
