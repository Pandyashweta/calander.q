import React, { useMemo, useState } from 'react';
import { ArrowRightLeft } from 'lucide-react';
import { TOOLS_BY_SLUG } from '../../services/tools/toolsRegistry';
import {
  addSubtractDate,
  calculateDateDifference,
  formatISODate,
} from '../../services/tools/dateService';
import { PublicToolsNavigationProps, ToolLayout } from '../../components/tools/ToolLayout';
import { CalculatorResult, ResultStatGrid } from '../../components/tools/CalculatorResult';

const todayIso = () => formatISODate(new Date());
const defaultEndIso = () => {
  const d = new Date();
  d.setDate(d.getDate() + 90);
  return formatISODate(d);
};

export const DateCalculatorPage: React.FC<PublicToolsNavigationProps> = (navProps) => {
  const { darkMode } = navProps;
  const tool = TOOLS_BY_SLUG['date-calculator'];

  const [mode, setMode] = useState<'difference' | 'add-subtract'>('difference');

  // Difference mode state
  const [startDate, setStartDate] = useState<string>(todayIso);
  const [endDate, setEndDate] = useState<string>(defaultEndIso);
  const [includeEndDate, setIncludeEndDate] = useState<boolean>(false);

  // Add/Subtract mode state
  const [baseDate, setBaseDate] = useState<string>(todayIso);
  const [operation, setOperation] = useState<'add' | 'subtract'>('add');
  const [years, setYears] = useState<number>(0);
  const [months, setMonths] = useState<number>(3);
  const [weeks, setWeeks] = useState<number>(0);
  const [days, setDays] = useState<number>(0);

  const diffResult = useMemo(
    () => calculateDateDifference(startDate, endDate, includeEndDate),
    [startDate, endDate, includeEndDate]
  );

  const shiftResult = useMemo(
    () => addSubtractDate(baseDate, operation, years, months, weeks, days),
    [baseDate, operation, years, months, weeks, days]
  );

  const inputClass = `w-full px-3.5 py-2.5 rounded-lg border text-[14px] outline-none transition-colors ${
    darkMode
      ? 'bg-[#16161B] border-white/[0.12] text-white focus:border-white/[0.3]'
      : 'bg-white border-neutral-200 text-neutral-900 focus:border-neutral-400'
  }`;

  const labelClass = `block text-[12.5px] font-medium mb-1.5 ${
    darkMode ? 'text-neutral-300' : 'text-neutral-700'
  }`;

  const handleResetDifference = () => {
    setStartDate(todayIso());
    setEndDate(defaultEndIso());
    setIncludeEndDate(false);
  };

  const handleResetShift = () => {
    setBaseDate(todayIso());
    setOperation('add');
    setYears(0);
    setMonths(3);
    setWeeks(0);
    setDays(0);
  };

  return (
    <ToolLayout tool={tool} {...navProps}>
      {/* Mode Switcher */}
      <div
        className={`inline-flex p-1 rounded-xl border mb-6 ${
          darkMode
            ? 'bg-[#17171C] border-white/[0.1]'
            : 'bg-neutral-100/90 border-neutral-200/80'
        }`}
      >
        <button
          type="button"
          onClick={() => setMode('difference')}
          className={`px-4 py-1.5 rounded-lg text-[13.5px] font-medium transition-colors cursor-pointer ${
            mode === 'difference'
              ? darkMode
                ? 'bg-white text-neutral-950'
                : 'bg-white text-neutral-950 shadow-2xs'
              : darkMode
              ? 'text-neutral-400 hover:text-white'
              : 'text-neutral-600 hover:text-neutral-900'
          }`}
        >
          Days Between Dates
        </button>
        <button
          type="button"
          onClick={() => setMode('add-subtract')}
          className={`px-4 py-1.5 rounded-lg text-[13.5px] font-medium transition-colors cursor-pointer ${
            mode === 'add-subtract'
              ? darkMode
                ? 'bg-white text-neutral-950'
                : 'bg-white text-neutral-950 shadow-2xs'
              : darkMode
              ? 'text-neutral-400 hover:text-white'
              : 'text-neutral-600 hover:text-neutral-900'
          }`}
        >
          Add / Subtract Time
        </button>
      </div>

      {mode === 'difference' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-4 items-end">
            <div>
              <label htmlFor="dc-start" className={labelClass}>
                Start date
              </label>
              <input
                id="dc-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className={inputClass}
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setStartDate(endDate);
                setEndDate(startDate);
              }}
              title="Swap dates"
              aria-label="Swap start and end dates"
              className={`h-[42px] px-3 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                darkMode
                  ? 'border-white/[0.12] text-neutral-300 hover:bg-white/[0.08]'
                  : 'border-neutral-200 text-neutral-600 hover:bg-neutral-100'
              }`}
            >
              <ArrowRightLeft className="w-4 h-4" />
            </button>

            <div>
              <label htmlFor="dc-end" className={labelClass}>
                End date
              </label>
              <input
                id="dc-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeEndDate}
              onChange={(e) => setIncludeEndDate(e.target.checked)}
              className="w-4 h-4 rounded accent-[#B91C1C]"
            />
            <span className={`text-[13.5px] ${darkMode ? 'text-neutral-300' : 'text-neutral-700'}`}>
              Include end date in count (+1 day)
            </span>
          </label>

          {'error' in diffResult ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-[13.5px] text-red-500">
              {diffResult.error}
            </div>
          ) : (
            <CalculatorResult
              title="Duration between dates"
              primaryValue={`${diffResult.totalDays.toLocaleString()} ${
                diffResult.totalDays === 1 ? 'day' : 'days'
              }`}
              subtitle={`${diffResult.years}y ${diffResult.months}m ${diffResult.days}d · From ${diffResult.startFormatted} to ${diffResult.endFormatted}${
                diffResult.isReversed ? ' (dates reversed)' : ''
              }`}
              copyText={`${diffResult.totalDays.toLocaleString()} days (${diffResult.years} years, ${diffResult.months} months, ${diffResult.days} days; ${diffResult.weekdays} weekdays, ${diffResult.weekends} weekend days)`}
              onReset={handleResetDifference}
              darkMode={darkMode}
            >
              <ResultStatGrid
                darkMode={darkMode}
                items={[
                  {
                    label: 'Weeks + days',
                    value: `${diffResult.weeks.toLocaleString()}w ${diffResult.remainingDays}d`,
                  },
                  {
                    label: 'Calendar span',
                    value: `${diffResult.years}y ${diffResult.months}m ${diffResult.days}d`,
                  },
                  {
                    label: 'Weekdays (Mon–Fri)',
                    value: diffResult.weekdays.toLocaleString(),
                  },
                  {
                    label: 'Weekend days',
                    value: diffResult.weekends.toLocaleString(),
                  },
                ]}
              />
            </CalculatorResult>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="dc-base" className={labelClass}>
                Starting date
              </label>
              <input
                id="dc-base"
                type="date"
                value={baseDate}
                onChange={(e) => setBaseDate(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <span className={labelClass}>Operation</span>
              <div className="grid grid-cols-2 gap-2">
                {(['add', 'subtract'] as const).map((op) => (
                  <button
                    key={op}
                    type="button"
                    onClick={() => setOperation(op)}
                    className={`py-2.5 rounded-lg border text-[13.5px] font-medium transition-colors cursor-pointer ${
                      operation === op
                        ? darkMode
                          ? 'bg-white text-neutral-950 border-white'
                          : 'bg-neutral-900 text-white border-neutral-900'
                        : darkMode
                        ? 'bg-[#16161B] text-neutral-300 border-white/[0.12] hover:border-white/[0.25]'
                        : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    {op === 'add' ? '+ Add' : '− Subtract'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {[
              { id: 'dc-yrs', label: 'Years', value: years, setter: setYears },
              { id: 'dc-mos', label: 'Months', value: months, setter: setMonths },
              { id: 'dc-wks', label: 'Weeks', value: weeks, setter: setWeeks },
              { id: 'dc-dys', label: 'Days', value: days, setter: setDays },
            ].map((field) => (
              <div key={field.id}>
                <label htmlFor={field.id} className={labelClass}>
                  {field.label}
                </label>
                <input
                  id={field.id}
                  type="number"
                  min={0}
                  max={5000}
                  value={field.value}
                  onChange={(e) => field.setter(Math.max(0, Number(e.target.value) || 0))}
                  className={`${inputClass} tabular-nums`}
                />
              </div>
            ))}
          </div>

          {'error' in shiftResult ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-[13.5px] text-red-500">
              {shiftResult.error}
            </div>
          ) : (
            <CalculatorResult
              title="Resulting date"
              primaryValue={shiftResult.readableDate}
              subtitle={`ISO date: ${shiftResult.isoDate} · Net change: ${
                shiftResult.dayDifference >= 0 ? '+' : ''
              }${shiftResult.dayDifference.toLocaleString()} days`}
              copyText={`${shiftResult.readableDate} (${shiftResult.isoDate})`}
              onReset={handleResetShift}
              darkMode={darkMode}
            >
              <ResultStatGrid
                darkMode={darkMode}
                items={[
                  { label: 'ISO 8601', value: shiftResult.isoDate },
                  { label: 'Day of week', value: shiftResult.weekday },
                  {
                    label: 'Net day shift',
                    value: `${shiftResult.dayDifference >= 0 ? '+' : ''}${shiftResult.dayDifference.toLocaleString()}d`,
                  },
                  {
                    label: 'Operation',
                    value: operation === 'add' ? 'Added' : 'Subtracted',
                  },
                ]}
              />
            </CalculatorResult>
          )}
        </div>
      )}
    </ToolLayout>
  );
};
