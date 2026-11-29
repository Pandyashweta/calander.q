import React, { useMemo, useState } from 'react';
import { TOOLS_BY_SLUG } from '../../services/tools/toolsRegistry';
import {
  calculateDayOfYear,
  dateFromDayOfYear,
  formatISODate,
  formatReadableDate,
} from '../../services/tools/dateService';
import { PublicToolsNavigationProps, ToolLayout } from '../../components/tools/ToolLayout';
import { CalculatorResult, ResultStatGrid } from '../../components/tools/CalculatorResult';

export const DayOfYearPage: React.FC<PublicToolsNavigationProps> = (navProps) => {
  const { darkMode } = navProps;
  const tool = TOOLS_BY_SLUG['day-of-year'];

  const [dateStr, setDateStr] = useState<string>(() => formatISODate(new Date()));
  const [reverseYear, setReverseYear] = useState<number>(() => new Date().getFullYear());
  const [reverseDayNum, setReverseDayNum] = useState<number>(100);

  const result = useMemo(() => calculateDayOfYear(dateStr), [dateStr]);
  const reverseDate = useMemo(
    () => dateFromDayOfYear(reverseYear, reverseDayNum),
    [reverseYear, reverseDayNum]
  );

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
      <div className="space-y-7">
        <div className="max-w-[360px]">
          <label htmlFor="doy-date" className={labelClass}>
            Select date
          </label>
          <input
            id="doy-date"
            type="date"
            value={dateStr}
            onChange={(e) => setDateStr(e.target.value)}
            className={inputClass}
          />
        </div>

        {'error' in result ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-[13.5px] text-red-500">
            {result.error}
          </div>
        ) : (
          <CalculatorResult
            title="Ordinal day of year"
            primaryValue={`Day ${result.dayOfYear} of ${result.totalDaysInYear}`}
            subtitle={`${result.readableDate} · ISO Ordinal: ${result.isoOrdinal}`}
            copyText={`Day ${result.dayOfYear} of ${result.totalDaysInYear} (${result.percentCompleted}% completed, ${result.daysRemaining} days remaining, Q${result.quarter})`}
            onReset={() => setDateStr(formatISODate(new Date()))}
            darkMode={darkMode}
          >
            <div className="space-y-4">
              {/* Year progress bar */}
              <div>
                <div className="flex items-center justify-between text-[12.5px] mb-1.5">
                  <span className={darkMode ? 'text-neutral-400' : 'text-neutral-600'}>
                    Year progress
                  </span>
                  <span
                    className={`font-semibold tabular-nums ${
                      darkMode ? 'text-white' : 'text-neutral-900'
                    }`}
                  >
                    {result.percentCompleted}%
                  </span>
                </div>
                <div
                  className={`h-2.5 rounded-full overflow-hidden ${
                    darkMode ? 'bg-white/[0.08]' : 'bg-neutral-200'
                  }`}
                >
                  <div
                    className="h-full bg-[#B91C1C] rounded-full transition-all"
                    style={{ width: `${Math.min(100, Math.max(0, result.percentCompleted))}%` }}
                  />
                </div>
              </div>

              <ResultStatGrid
                darkMode={darkMode}
                items={[
                  { label: 'Days remaining', value: String(result.daysRemaining) },
                  { label: 'Quarter', value: `Q${result.quarter}` },
                  { label: 'Weekday', value: result.weekdayName },
                  {
                    label: 'Year type',
                    value: result.isLeapYear ? 'Leap (366d)' : 'Common (365d)',
                  },
                ]}
              />
            </div>
          </CalculatorResult>
        )}

        {/* Reverse lookup: Day Number -> Date */}
        <div
          className={`pt-6 border-t ${
            darkMode ? 'border-white/[0.09]' : 'border-neutral-200'
          }`}
        >
          <h3
            className={`text-[15px] font-semibold mb-3.5 ${
              darkMode ? 'text-white' : 'text-neutral-900'
            }`}
          >
            Find date from day number
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label htmlFor="doy-rev-yr" className={labelClass}>
                Year
              </label>
              <input
                id="doy-rev-yr"
                type="number"
                min={1}
                max={9999}
                value={reverseYear}
                onChange={(e) => setReverseYear(Number(e.target.value) || new Date().getFullYear())}
                className={`${inputClass} tabular-nums`}
              />
            </div>
            <div>
              <label htmlFor="doy-rev-num" className={labelClass}>
                Day number (1–366)
              </label>
              <input
                id="doy-rev-num"
                type="number"
                min={1}
                max={366}
                value={reverseDayNum}
                onChange={(e) => setReverseDayNum(Number(e.target.value) || 1)}
                className={`${inputClass} tabular-nums`}
              />
            </div>
            <div
              className={`rounded-lg border px-4 py-2.5 text-[14px] ${
                darkMode
                  ? 'bg-[#141418] border-white/[0.1] text-white'
                  : 'bg-neutral-50 border-neutral-200 text-neutral-900'
              }`}
            >
              {'error' in reverseDate ? (
                <span className="text-red-500 text-[13px]">{reverseDate.error}</span>
              ) : (
                <span className="font-medium">{formatReadableDate(reverseDate)}</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
