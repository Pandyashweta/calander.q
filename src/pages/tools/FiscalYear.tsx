import React, { useMemo, useState } from 'react';
import { TOOLS_BY_SLUG } from '../../services/tools/toolsRegistry';
import {
  FISCAL_COUNTRY_PRESETS,
  MONTH_FULL,
  calculateFiscalYear,
  formatISODate,
  formatReadableDate,
} from '../../services/tools/dateService';
import { PublicToolsNavigationProps, ToolLayout } from '../../components/tools/ToolLayout';
import { CalculatorResult, ResultStatGrid } from '../../components/tools/CalculatorResult';

export const FiscalYearPage: React.FC<PublicToolsNavigationProps> = (navProps) => {
  const { darkMode } = navProps;
  const tool = TOOLS_BY_SLUG['fiscal-year'];

  const [presetId, setPresetId] = useState<string>('IN');
  const [startMonth, setStartMonth] = useState<number>(4);
  const [startDay, setStartDay] = useState<number>(1);
  const [refDateStr, setRefDateStr] = useState<string>(() => formatISODate(new Date()));

  const handlePresetChange = (id: string) => {
    setPresetId(id);
    if (id === 'CUSTOM') return;
    const found = FISCAL_COUNTRY_PRESETS.find((p) => p.id === id);
    if (found) {
      setStartMonth(found.startMonth);
      setStartDay(found.startDay);
    }
  };

  const result = useMemo(
    () => calculateFiscalYear(refDateStr, startMonth, startDay),
    [refDateStr, startMonth, startDay]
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
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="fy-preset" className={labelClass}>
              Country / fiscal schedule preset
            </label>
            <select
              id="fy-preset"
              value={presetId}
              onChange={(e) => handlePresetChange(e.target.value)}
              className={inputClass}
            >
              {FISCAL_COUNTRY_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
              <option value="CUSTOM">Custom fiscal year start date</option>
            </select>
          </div>

          <div>
            <label htmlFor="fy-ref" className={labelClass}>
              Reference date
            </label>
            <input
              id="fy-ref"
              type="date"
              value={refDateStr}
              onChange={(e) => setRefDateStr(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label htmlFor="fy-month" className={labelClass}>
              Fiscal start month
            </label>
            <select
              id="fy-month"
              value={startMonth}
              onChange={(e) => {
                setPresetId('CUSTOM');
                setStartMonth(Number(e.target.value));
              }}
              className={inputClass}
            >
              {MONTH_FULL.map((m, idx) => (
                <option key={m} value={idx + 1}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="fy-day" className={labelClass}>
              Fiscal start day
            </label>
            <input
              id="fy-day"
              type="number"
              min={1}
              max={31}
              value={startDay}
              onChange={(e) => {
                setPresetId('CUSTOM');
                setStartDay(Math.max(1, Math.min(31, Number(e.target.value) || 1)));
              }}
              className={`${inputClass} tabular-nums`}
            />
          </div>
        </div>

        {'error' in result ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-[13.5px] text-red-500">
            {result.error}
          </div>
        ) : (
          <CalculatorResult
            title="Current fiscal year & quarter"
            primaryValue={`${result.fiscalYearLabel} · Q${result.currentQuarter}`}
            subtitle={`${formatReadableDate(result.startDate)} – ${formatReadableDate(
              result.endDate
            )}`}
            copyText={`${result.fiscalYearLabel} Q${result.currentQuarter} (${formatISODate(
              result.startDate
            )} to ${formatISODate(result.endDate)}, ${result.remainingDays} days remaining)`}
            onReset={() => {
              handlePresetChange('IN');
              setRefDateStr(formatISODate(new Date()));
            }}
            darkMode={darkMode}
          >
            <div className="space-y-5">
              {/* Progress */}
              <div>
                <div className="flex justify-between text-[12.5px] mb-1.5">
                  <span className={darkMode ? 'text-neutral-400' : 'text-neutral-600'}>
                    Fiscal year elapsed (Day {result.dayInFiscalYear} of {result.totalDaysInFiscalYear})
                  </span>
                  <span className="font-semibold tabular-nums">{result.percentCompleted}%</span>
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
                  { label: 'FY start', value: formatISODate(result.startDate) },
                  { label: 'FY end', value: formatISODate(result.endDate) },
                  { label: 'Active quarter', value: `Q${result.currentQuarter}` },
                  { label: 'Days remaining', value: String(result.remainingDays) },
                ]}
              />

              {/* Quarter cards */}
              <div>
                <div
                  className={`text-[12.5px] font-medium mb-2.5 ${
                    darkMode ? 'text-neutral-300' : 'text-neutral-700'
                  }`}
                >
                  Fiscal quarters ({result.fiscalYearLabel})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {result.quarters.map((q) => (
                    <div
                      key={q.label}
                      className={`rounded-lg border p-3.5 ${
                        q.isCurrent
                          ? darkMode
                            ? 'bg-[#B91C1C]/15 border-[#B91C1C]/60'
                            : 'bg-red-50/70 border-[#B91C1C]/50'
                          : darkMode
                          ? 'bg-[#101014] border-white/[0.08]'
                          : 'bg-white border-neutral-200/80'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[14px] font-semibold">{q.label}</span>
                        {q.isCurrent && (
                          <span className="text-[11px] font-medium text-[#B91C1C]">Active</span>
                        )}
                      </div>
                      <div
                        className={`text-[12.5px] tabular-nums ${
                          darkMode ? 'text-neutral-300' : 'text-neutral-600'
                        }`}
                      >
                        {formatISODate(q.start)}
                        <br />
                        to {formatISODate(q.end)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CalculatorResult>
        )}
      </div>
    </ToolLayout>
  );
};
