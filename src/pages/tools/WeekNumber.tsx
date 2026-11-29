import React, { useMemo, useState } from 'react';
import { TOOLS_BY_SLUG } from '../../services/tools/toolsRegistry';
import {
  WeekStartConvention,
  calculateWeekNumber,
  formatISODate,
  formatReadableDate,
} from '../../services/tools/dateService';
import { PublicToolsNavigationProps, ToolLayout } from '../../components/tools/ToolLayout';
import { CalculatorResult, ResultStatGrid } from '../../components/tools/CalculatorResult';

export const WeekNumberPage: React.FC<PublicToolsNavigationProps> = (navProps) => {
  const { darkMode } = navProps;
  const tool = TOOLS_BY_SLUG['week-number'];

  const [dateStr, setDateStr] = useState<string>(() => formatISODate(new Date()));
  const [weekStartsOn, setWeekStartsOn] = useState<WeekStartConvention>('monday');

  const result = useMemo(
    () => calculateWeekNumber(dateStr, weekStartsOn),
    [dateStr, weekStartsOn]
  );

  const inputClass = `w-full px-3.5 py-2.5 rounded-lg border text-[14px] outline-none transition-colors ${
    darkMode
      ? 'bg-[#16161B] border-white/[0.12] text-white focus:border-white/[0.3]'
      : 'bg-white border-neutral-200 text-neutral-900 focus:border-neutral-400'
  }`;

  return (
    <ToolLayout tool={tool} {...navProps}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="wn-date"
              className={`block text-[12.5px] font-medium mb-1.5 ${
                darkMode ? 'text-neutral-300' : 'text-neutral-700'
              }`}
            >
              Select date
            </label>
            <input
              id="wn-date"
              type="date"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <span
              className={`block text-[12.5px] font-medium mb-1.5 ${
                darkMode ? 'text-neutral-300' : 'text-neutral-700'
              }`}
            >
              Week starts on
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'monday', label: 'Monday (ISO)' },
                  { id: 'sunday', label: 'Sunday' },
                  { id: 'saturday', label: 'Saturday' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setWeekStartsOn(opt.id)}
                  className={`py-2.5 px-2 rounded-lg border text-[13px] font-medium transition-colors cursor-pointer ${
                    weekStartsOn === opt.id
                      ? darkMode
                        ? 'bg-white text-neutral-950 border-white'
                        : 'bg-neutral-900 text-white border-neutral-900'
                      : darkMode
                      ? 'bg-[#16161B] text-neutral-300 border-white/[0.12] hover:border-white/[0.25]'
                      : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {'error' in result ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-[13.5px] text-red-500">
            {result.error}
          </div>
        ) : (
          <CalculatorResult
            title={
              weekStartsOn === 'monday'
                ? 'ISO 8601 week number'
                : `Week of year (${weekStartsOn} start)`
            }
            primaryValue={`Week ${result.customWeekNumber} of ${result.customWeekYear}`}
            subtitle={`ISO 8601 notation: ${result.isoString} · Week spans ${formatReadableDate(
              result.weekStartDate
            )} – ${formatReadableDate(result.weekEndDate)}`}
            copyText={`Week ${result.customWeekNumber} (${result.isoString}) · ${formatISODate(
              result.weekStartDate
            )} to ${formatISODate(result.weekEndDate)}`}
            onReset={() => {
              setDateStr(formatISODate(new Date()));
              setWeekStartsOn('monday');
            }}
            darkMode={darkMode}
          >
            <ResultStatGrid
              darkMode={darkMode}
              items={[
                { label: 'ISO week', value: `W${String(result.isoWeek).padStart(2, '0')}` },
                {
                  label: 'ISO week-year',
                  value: String(result.isoWeekYear),
                  hint: `${result.totalIsoWeeksInYear} ISO weeks total`,
                },
                {
                  label: 'Day of week',
                  value: result.weekdayName,
                  hint: `ISO weekday #${result.isoWeekday}`,
                },
                {
                  label: 'Week range',
                  value: `${formatISODate(result.weekStartDate).slice(5)} → ${formatISODate(
                    result.weekEndDate
                  ).slice(5)}`,
                },
              ]}
            />
          </CalculatorResult>
        )}
      </div>
    </ToolLayout>
  );
};
