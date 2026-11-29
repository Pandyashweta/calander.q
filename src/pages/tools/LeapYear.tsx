import React, { useMemo, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { TOOLS_BY_SLUG } from '../../services/tools/toolsRegistry';
import { checkLeapYear, getLeapYearsInRange } from '../../services/tools/dateService';
import { PublicToolsNavigationProps, ToolLayout } from '../../components/tools/ToolLayout';
import { CalculatorResult, ResultStatGrid } from '../../components/tools/CalculatorResult';

export const LeapYearPage: React.FC<PublicToolsNavigationProps> = (navProps) => {
  const { darkMode } = navProps;
  const tool = TOOLS_BY_SLUG['leap-year'];

  const [year, setYear] = useState<number>(() => new Date().getFullYear());
  const [rangeStart, setRangeStart] = useState<number>(2000);
  const [rangeEnd, setRangeEnd] = useState<number>(2050);
  const [rangeCalendar, setRangeCalendar] = useState<'gregorian' | 'julian'>('gregorian');

  const checkResult = useMemo(() => checkLeapYear(year), [year]);
  const rangeResult = useMemo(
    () => getLeapYearsInRange(rangeStart, rangeEnd, rangeCalendar),
    [rangeStart, rangeEnd, rangeCalendar]
  );

  const inputClass = `w-full px-3.5 py-2.5 rounded-lg border text-[14px] outline-none transition-colors tabular-nums ${
    darkMode
      ? 'bg-[#16161B] border-white/[0.12] text-white focus:border-white/[0.3]'
      : 'bg-white border-neutral-200 text-neutral-900 focus:border-neutral-400'
  }`;

  const labelClass = `block text-[12.5px] font-medium mb-1.5 ${
    darkMode ? 'text-neutral-300' : 'text-neutral-700'
  }`;

  return (
    <ToolLayout tool={tool} {...navProps}>
      <div className="space-y-8">
        {/* Single year checker */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-end gap-3">
            <div className="w-full sm:w-[220px]">
              <label htmlFor="ly-year" className={labelClass}>
                Enter year to check
              </label>
              <input
                id="ly-year"
                type="number"
                min={1}
                max={9999}
                value={year}
                onChange={(e) => setYear(Number(e.target.value) || 0)}
                className={inputClass}
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[1900, 2000, 2024, 2026, 2028, 2100].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setYear(sample)}
                  className={`px-3 py-2 rounded-lg border text-[12.5px] font-medium tabular-nums cursor-pointer transition-colors ${
                    year === sample
                      ? darkMode
                        ? 'bg-white text-neutral-950 border-white'
                        : 'bg-neutral-900 text-white border-neutral-900'
                      : darkMode
                      ? 'border-white/[0.12] text-neutral-300 hover:bg-white/[0.06]'
                      : 'border-neutral-200 text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          {'error' in checkResult ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-[13.5px] text-red-500">
              {checkResult.error}
            </div>
          ) : (
            <CalculatorResult
              title={`Leap year status for ${checkResult.year}`}
              primaryValue={
                checkResult.isGregorianLeap
                  ? `${checkResult.year} is a Gregorian Leap Year`
                  : `${checkResult.year} is a Common Year (365 days)`
              }
              subtitle={checkResult.gregorianReason}
              copyText={`${checkResult.year}: Gregorian ${
                checkResult.isGregorianLeap ? 'Leap Year (366 days)' : 'Common Year (365 days)'
              } · Julian ${checkResult.isJulianLeap ? 'Leap Year' : 'Common Year'}`}
              onReset={() => setYear(new Date().getFullYear())}
              darkMode={darkMode}
            >
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div
                    className={`rounded-lg border p-3.5 ${
                      darkMode
                        ? 'bg-[#101014] border-white/[0.08]'
                        : 'bg-white border-neutral-200/80'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      {checkResult.isGregorianLeap ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <XCircle className="w-4 h-4 text-neutral-400" />
                      )}
                      <span className="text-[13.5px] font-semibold">Gregorian Calendar</span>
                    </div>
                    <p
                      className={`text-[12.5px] leading-relaxed ${
                        darkMode ? 'text-neutral-400' : 'text-neutral-600'
                      }`}
                    >
                      {checkResult.gregorianReason}
                    </p>
                  </div>

                  <div
                    className={`rounded-lg border p-3.5 ${
                      darkMode
                        ? 'bg-[#101014] border-white/[0.08]'
                        : 'bg-white border-neutral-200/80'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      {checkResult.isJulianLeap ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <XCircle className="w-4 h-4 text-neutral-400" />
                      )}
                      <span className="text-[13.5px] font-semibold">Julian Calendar</span>
                    </div>
                    <p
                      className={`text-[12.5px] leading-relaxed ${
                        darkMode ? 'text-neutral-400' : 'text-neutral-600'
                      }`}
                    >
                      {checkResult.julianReason}
                    </p>
                  </div>
                </div>

                <ResultStatGrid
                  darkMode={darkMode}
                  items={[
                    {
                      label: 'Next Gregorian leap',
                      value: String(checkResult.nextGregorianLeap),
                    },
                    {
                      label: 'Previous leap years',
                      value: checkResult.previousGregorianLeaps.join(', ') || 'None',
                    },
                    {
                      label: 'Next Julian leap',
                      value: String(checkResult.nextJulianLeap),
                    },
                    {
                      label: 'February length',
                      value: checkResult.isGregorianLeap ? '29 days' : '28 days',
                    },
                  ]}
                />
              </div>
            </CalculatorResult>
          )}
        </div>

        {/* Range generator */}
        <div
          className={`pt-6 border-t space-y-4 ${
            darkMode ? 'border-white/[0.09]' : 'border-neutral-200'
          }`}
        >
          <h3
            className={`text-[16px] font-semibold ${
              darkMode ? 'text-white' : 'text-neutral-900'
            }`}
          >
            List leap years in a range
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="ly-rstart" className={labelClass}>
                Start year
              </label>
              <input
                id="ly-rstart"
                type="number"
                min={1}
                max={9999}
                value={rangeStart}
                onChange={(e) => setRangeStart(Number(e.target.value) || 0)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="ly-rend" className={labelClass}>
                End year
              </label>
              <input
                id="ly-rend"
                type="number"
                min={1}
                max={9999}
                value={rangeEnd}
                onChange={(e) => setRangeEnd(Number(e.target.value) || 0)}
                className={inputClass}
              />
            </div>
            <div>
              <span className={labelClass}>Calendar rule</span>
              <div className="grid grid-cols-2 gap-2">
                {(['gregorian', 'julian'] as const).map((cal) => (
                  <button
                    key={cal}
                    type="button"
                    onClick={() => setRangeCalendar(cal)}
                    className={`py-2.5 rounded-lg border text-[13px] font-medium capitalize cursor-pointer ${
                      rangeCalendar === cal
                        ? darkMode
                          ? 'bg-white text-neutral-950 border-white'
                          : 'bg-neutral-900 text-white border-neutral-900'
                        : darkMode
                        ? 'bg-[#16161B] text-neutral-300 border-white/[0.12]'
                        : 'bg-white text-neutral-700 border-neutral-200'
                    }`}
                  >
                    {cal}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {'error' in rangeResult ? (
            <div className="text-[13.5px] text-red-500">{rangeResult.error}</div>
          ) : (
            <div
              className={`rounded-xl border p-4 ${
                darkMode
                  ? 'bg-[#141418] border-white/[0.09]'
                  : 'bg-neutral-50 border-neutral-200'
              }`}
            >
              <div
                className={`text-[12.5px] font-medium mb-2.5 ${
                  darkMode ? 'text-neutral-400' : 'text-neutral-600'
                }`}
              >
                {rangeResult.length} leap years between {Math.min(rangeStart, rangeEnd)} and{' '}
                {Math.max(rangeStart, rangeEnd)} ({rangeCalendar})
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-[200px] overflow-y-auto">
                {rangeResult.map((y) => (
                  <span
                    key={y}
                    className={`px-2.5 py-1 rounded-md text-[12.5px] font-medium tabular-nums border ${
                      darkMode
                        ? 'bg-[#101014] border-white/[0.08] text-neutral-200'
                        : 'bg-white border-neutral-200 text-neutral-800'
                    }`}
                  >
                    {y}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
};
