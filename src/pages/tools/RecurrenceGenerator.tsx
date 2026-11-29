import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { TOOLS_BY_SLUG } from '../../services/tools/toolsRegistry';
import { formatISODate } from '../../services/tools/dateService';
import {
  MonthlyMode,
  RecurrenceConfig,
  RecurrenceEndMode,
  RecurrenceFrequency,
  generateRecurrence,
} from '../../services/tools/recurrenceService';
import { downloadIcs } from '../../utils/icsExport';
import { PublicToolsNavigationProps, ToolLayout } from '../../components/tools/ToolLayout';
import { CalculatorResult } from '../../components/tools/CalculatorResult';

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const defaultUntil = () => {
  const d = new Date();
  d.setMonth(d.getMonth() + 6);
  return formatISODate(d);
};

export const RecurrenceGeneratorPage: React.FC<PublicToolsNavigationProps> = (navProps) => {
  const { darkMode } = navProps;
  const tool = TOOLS_BY_SLUG['recurrence-generator'];

  const [title, setTitle] = useState('Team Planning Sync');
  const [startDate, setStartDate] = useState<string>(() => formatISODate(new Date()));
  const [startTime, setStartTime] = useState('10:00');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [frequency, setFrequency] = useState<RecurrenceFrequency>('WEEKLY');
  const [interval, setInterval] = useState(1);
  const [weeklyDays, setWeeklyDays] = useState<number[]>([1, 3, 5]);
  const [monthlyMode, setMonthlyMode] = useState<MonthlyMode>('nth-weekday');
  const [monthlyDay, setMonthlyDay] = useState<number>(15);
  const [monthlyNth, setMonthlyNth] = useState<1 | 2 | 3 | 4 | -1>(-1);
  const [monthlyWeekday, setMonthlyWeekday] = useState<number>(5);
  const [endMode, setEndMode] = useState<RecurrenceEndMode>('count');
  const [count, setCount] = useState(12);
  const [untilDate, setUntilDate] = useState<string>(defaultUntil);

  const config: RecurrenceConfig = useMemo(
    () => ({
      title,
      startDate,
      startTime,
      durationMinutes,
      frequency,
      interval,
      weeklyDays,
      monthlyMode,
      monthlyDay,
      monthlyNth,
      monthlyWeekday,
      endMode,
      count,
      untilDate,
    }),
    [
      title,
      startDate,
      startTime,
      durationMinutes,
      frequency,
      interval,
      weeklyDays,
      monthlyMode,
      monthlyDay,
      monthlyNth,
      monthlyWeekday,
      endMode,
      count,
      untilDate,
    ]
  );

  const output = useMemo(() => generateRecurrence(config), [config]);

  const toggleWeeklyDay = (d: number) => {
    setWeeklyDays((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort((a, b) => a - b)
    );
  };

  const handleDownloadIcs = () => {
    if ('error' in output) return;
    const slug = (title.trim() || 'recurring-event')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    downloadIcs(`${slug || 'recurrence'}.ics`, output.icsContent);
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
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
          <div className="sm:col-span-5">
            <label htmlFor="rg-title" className={labelClass}>
              Event title (for .ics export)
            </label>
            <input
              id="rg-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="rg-start" className={labelClass}>
              Start date
            </label>
            <input
              id="rg-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="rg-time" className={labelClass}>
              Start time
            </label>
            <input
              id="rg-time"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="rg-dur" className={labelClass}>
              Duration (m)
            </label>
            <input
              id="rg-dur"
              type="number"
              min={15}
              max={720}
              step={15}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value) || 60)}
              className={`${inputClass} tabular-nums`}
            />
          </div>
        </div>

        {/* Frequency + Interval */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
          <div className="sm:col-span-6">
            <span className={labelClass}>Frequency</span>
            <div className="grid grid-cols-4 gap-2">
              {(['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'] as const).map((freq) => (
                <button
                  key={freq}
                  type="button"
                  onClick={() => setFrequency(freq)}
                  className={`py-2.5 rounded-lg border text-[12.5px] font-medium capitalize cursor-pointer ${
                    frequency === freq
                      ? darkMode
                        ? 'bg-white text-neutral-950 border-white'
                        : 'bg-neutral-900 text-white border-neutral-900'
                      : darkMode
                      ? 'bg-[#16161B] text-neutral-300 border-white/[0.12]'
                      : 'bg-white text-neutral-700 border-neutral-200'
                  }`}
                >
                  {freq.toLowerCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="rg-interval" className={labelClass}>
              Every X
            </label>
            <input
              id="rg-interval"
              type="number"
              min={1}
              max={365}
              value={interval}
              onChange={(e) => setInterval(Math.max(1, Number(e.target.value) || 1))}
              className={`${inputClass} tabular-nums`}
            />
          </div>

          <div className="sm:col-span-4">
            <span className={labelClass}>Ends</span>
            <div className="flex gap-2">
              <select
                value={endMode}
                onChange={(e) => setEndMode(e.target.value as RecurrenceEndMode)}
                className={inputClass}
              >
                <option value="count">After N occurrences</option>
                <option value="until">On end date</option>
              </select>
              {endMode === 'count' ? (
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={count}
                  onChange={(e) => setCount(Math.max(1, Math.min(200, Number(e.target.value) || 1)))}
                  aria-label="Number of occurrences"
                  className={`${inputClass} w-24 shrink-0 tabular-nums`}
                />
              ) : (
                <input
                  type="date"
                  value={untilDate}
                  onChange={(e) => setUntilDate(e.target.value)}
                  aria-label="End date"
                  className={inputClass}
                />
              )}
            </div>
          </div>
        </div>

        {/* Conditional pattern controls */}
        {frequency === 'WEEKLY' && (
          <div>
            <span className={labelClass}>Repeat on weekdays</span>
            <div className="grid grid-cols-7 gap-2 max-w-[460px]">
              {WEEKDAY_SHORT.map((lbl, idx) => {
                const active = weeklyDays.includes(idx);
                return (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => toggleWeeklyDay(idx)}
                    className={`py-2 rounded-lg border text-[12.5px] font-medium cursor-pointer ${
                      active
                        ? darkMode
                          ? 'bg-white text-neutral-950 border-white'
                          : 'bg-neutral-900 text-white border-neutral-900'
                        : darkMode
                        ? 'bg-[#16161B] text-neutral-400 border-white/[0.1]'
                        : 'bg-white text-neutral-600 border-neutral-200'
                    }`}
                  >
                    {lbl}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {frequency === 'MONTHLY' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="rg-mmode" className={labelClass}>
                Monthly pattern
              </label>
              <select
                id="rg-mmode"
                value={monthlyMode}
                onChange={(e) => setMonthlyMode(e.target.value as MonthlyMode)}
                className={inputClass}
              >
                <option value="day-of-month">On day of month (e.g. 15th)</option>
                <option value="nth-weekday">On Nth / last weekday</option>
              </select>
            </div>

            {monthlyMode === 'day-of-month' ? (
              <div>
                <label htmlFor="rg-mday" className={labelClass}>
                  Day of month (1–31)
                </label>
                <input
                  id="rg-mday"
                  type="number"
                  min={1}
                  max={31}
                  value={monthlyDay}
                  onChange={(e) =>
                    setMonthlyDay(Math.max(1, Math.min(31, Number(e.target.value) || 1)))
                  }
                  className={`${inputClass} tabular-nums`}
                />
              </div>
            ) : (
              <>
                <div>
                  <label htmlFor="rg-mnth" className={labelClass}>
                    Position in month
                  </label>
                  <select
                    id="rg-mnth"
                    value={monthlyNth}
                    onChange={(e) => setMonthlyNth(Number(e.target.value) as 1 | 2 | 3 | 4 | -1)}
                    className={inputClass}
                  >
                    <option value={1}>First</option>
                    <option value={2}>Second</option>
                    <option value={3}>Third</option>
                    <option value={4}>Fourth</option>
                    <option value={-1}>Last</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="rg-mwd" className={labelClass}>
                    Weekday
                  </label>
                  <select
                    id="rg-mwd"
                    value={monthlyWeekday}
                    onChange={(e) => setMonthlyWeekday(Number(e.target.value))}
                    className={inputClass}
                  >
                    {WEEKDAY_SHORT.map((lbl, idx) => (
                      <option key={lbl} value={idx}>
                        {lbl}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}
          </div>
        )}

        {'error' in output ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-[13.5px] text-red-500">
            {output.error}
          </div>
        ) : (
          <CalculatorResult
            title="Generated RFC 5545 recurrence rule"
            primaryValue={output.humanSummary}
            subtitle={`RRULE:${output.rrule}`}
            copyText={`RRULE:${output.rrule}\n\nOccurrences:\n${output.occurrences
              .map((o) => `${o.index}. ${o.readableDate} (${o.isoDate})`)
              .join('\n')}`}
            darkMode={darkMode}
          >
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <code
                  className={`px-3 py-1.5 rounded-lg text-[12.5px] font-mono border break-all ${
                    darkMode
                      ? 'bg-[#0E0E12] border-white/[0.08] text-neutral-200'
                      : 'bg-white border-neutral-200 text-neutral-800'
                  }`}
                >
                  RRULE:{output.rrule}
                </code>

                <button
                  type="button"
                  onClick={handleDownloadIcs}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-[13px] font-medium transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Export .ics file</span>
                </button>
              </div>

              <div>
                <div
                  className={`text-[12.5px] font-medium mb-2 ${
                    darkMode ? 'text-neutral-300' : 'text-neutral-700'
                  }`}
                >
                  Upcoming occurrences ({output.occurrences.length})
                </div>
                <div
                  className={`rounded-lg border max-h-[280px] overflow-y-auto divide-y text-[13px] ${
                    darkMode
                      ? 'bg-[#101014] border-white/[0.08] divide-white/[0.06]'
                      : 'bg-white border-neutral-200 divide-neutral-100'
                  }`}
                >
                  {output.occurrences.map((occ) => (
                    <div
                      key={`${occ.index}-${occ.isoDate}`}
                      className="px-3.5 py-2 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-[11.5px] font-mono opacity-50 w-6">
                          #{occ.index}
                        </span>
                        <span className="font-medium">{occ.readableDate}</span>
                      </div>
                      <span className="font-mono text-[12px] opacity-65">{occ.isoDate}</span>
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
