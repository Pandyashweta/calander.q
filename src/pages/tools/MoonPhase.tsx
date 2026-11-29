import React, { useMemo, useState } from 'react';
import { TOOLS_BY_SLUG } from '../../services/tools/toolsRegistry';
import {
  MONTH_FULL,
  formatISODate,
  formatReadableDate,
  parseISODateStrict,
} from '../../services/tools/dateService';
import {
  calculateMoonPhase,
  getMonthlyMoonCalendar,
} from '../../services/tools/astronomyToolService';
import { GLOBAL_CITIES } from '../../services/tools/timezoneService';
import { PublicToolsNavigationProps, ToolLayout } from '../../components/tools/ToolLayout';
import { CalculatorResult, ResultStatGrid } from '../../components/tools/CalculatorResult';

const MoonDiscSvg: React.FC<{ phaseFraction: number; size?: number }> = ({
  phaseFraction,
  size = 96,
}) => {
  // Renders an accurate illuminated moon disc SVG for phaseFraction in [0..1)
  const r = 44;
  const cx = 50;
  const cy = 50;
  const phaseAngle = phaseFraction * 2 * Math.PI;
  const waxing = phaseFraction < 0.5;
  const k = Math.cos(phaseAngle); // +1 New, 0 Quarter, -1 Full
  const rx = Math.abs(k) * r;

  // Sweep flags for the illuminated limb
  const outerSweep = waxing ? 1 : 0;
  const innerSweep = waxing ? (k > 0 ? 0 : 1) : k > 0 ? 1 : 0;

  const litPath =
    phaseFraction < 0.015 || phaseFraction > 0.985
      ? ''
      : phaseFraction > 0.485 && phaseFraction < 0.515
      ? `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r} Z`
      : `M ${cx} ${cy - r} A ${r} ${r} 0 0 ${outerSweep} ${cx} ${cy + r} A ${rx} ${r} 0 0 ${innerSweep} ${cx} ${cy - r} Z`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx={cx} cy={cy} r={r} fill="#1C1D24" stroke="#3F4152" strokeWidth="1.5" />
      {litPath && <path d={litPath} fill="#F4F1E8" />}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
    </svg>
  );
};

export const MoonPhasePage: React.FC<PublicToolsNavigationProps> = (navProps) => {
  const { darkMode } = navProps;
  const tool = TOOLS_BY_SLUG['moon-phase'];

  const [dateStr, setDateStr] = useState<string>(() => formatISODate(new Date()));
  const [cityId, setCityId] = useState<string>('delhi');

  const selectedCity = useMemo(
    () => GLOBAL_CITIES.find((c) => c.id === cityId) || GLOBAL_CITIES[0],
    [cityId]
  );

  const moon = useMemo(
    () => calculateMoonPhase(dateStr, selectedCity.lat, selectedCity.lng),
    [dateStr, selectedCity]
  );

  const parsedDate = useMemo(() => parseISODateStrict(dateStr) || new Date(), [dateStr]);

  const monthCalendar = useMemo(
    () => getMonthlyMoonCalendar(parsedDate.getFullYear(), parsedDate.getMonth()),
    [parsedDate]
  );

  const firstWeekdayOffset = useMemo(
    () => new Date(parsedDate.getFullYear(), parsedDate.getMonth(), 1).getDay(),
    [parsedDate]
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
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="mp-date" className={labelClass}>
              Select date
            </label>
            <input
              id="mp-date"
              type="date"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="mp-city" className={labelClass}>
              Reference location (for approx. moonrise/moonset)
            </label>
            <select
              id="mp-city"
              value={cityId}
              onChange={(e) => setCityId(e.target.value)}
              className={inputClass}
            >
              {GLOBAL_CITIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.city}, {c.country}
                </option>
              ))}
            </select>
          </div>
        </div>

        {'error' in moon ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-[13.5px] text-red-500">
            {moon.error}
          </div>
        ) : (
          <CalculatorResult
            title={`Lunar phase · ${formatReadableDate(moon.date)}`}
            primaryValue={`${moon.phaseName} (${moon.illuminationPercent}%)`}
            subtitle={`Moon age: ${moon.ageDays} days · ${
              moon.isWaxing ? 'Waxing (growing brighter)' : 'Waning (decreasing illumination)'
            } · Approx. distance ${moon.distanceKm.toLocaleString()} km`}
            copyText={`${moon.phaseName} (${moon.illuminationPercent}% illuminated, age ${moon.ageDays} days) on ${moon.isoDate}. Next Full Moon: ${formatISODate(
              moon.nextFullMoon
            )}. Next New Moon: ${formatISODate(moon.nextNewMoon)}.`}
            onReset={() => setDateStr(formatISODate(new Date()))}
            darkMode={darkMode}
          >
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="p-3 rounded-2xl bg-[#0D0E14] border border-white/[0.1] shadow-inner">
                  <MoonDiscSvg phaseFraction={moon.phaseFraction} size={108} />
                </div>

                <div className="flex-1 w-full">
                  <ResultStatGrid
                    darkMode={darkMode}
                    items={[
                      { label: 'Illumination', value: `${moon.illuminationPercent}%` },
                      { label: 'Lunar age', value: `${moon.ageDays} days` },
                      {
                        label: 'Approx. moonrise',
                        value: moon.approxMoonrise,
                        hint: selectedCity.city,
                      },
                      {
                        label: 'Approx. moonset',
                        value: moon.approxMoonset,
                        hint: selectedCity.city,
                      },
                    ]}
                  />
                </div>
              </div>

              {/* Upcoming lunar milestones */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Next New Moon', date: moon.nextNewMoon },
                  { label: 'Next First Quarter', date: moon.nextFirstQuarter },
                  { label: 'Next Full Moon', date: moon.nextFullMoon },
                  { label: 'Next Last Quarter', date: moon.nextLastQuarter },
                ].map((m) => (
                  <button
                    key={m.label}
                    type="button"
                    onClick={() => setDateStr(formatISODate(m.date))}
                    className={`text-left rounded-lg border px-3.5 py-2.5 transition-colors cursor-pointer ${
                      darkMode
                        ? 'bg-[#101014] border-white/[0.08] hover:border-white/[0.22]'
                        : 'bg-white border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    <div
                      className={`text-[11.5px] ${
                        darkMode ? 'text-neutral-400' : 'text-neutral-500'
                      }`}
                    >
                      {m.label}
                    </div>
                    <div className="text-[14px] font-semibold tabular-nums mt-0.5">
                      {formatISODate(m.date)}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </CalculatorResult>
        )}

        {/* Monthly Moon Phase Calendar */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3
              className={`text-[15.5px] font-semibold ${
                darkMode ? 'text-white' : 'text-neutral-900'
              }`}
            >
              Monthly lunar calendar - {MONTH_FULL[parsedDate.getMonth()]} {parsedDate.getFullYear()}
            </h3>
            <span className={`text-[12px] ${darkMode ? 'text-neutral-400' : 'text-neutral-500'}`}>
              Click any day to inspect
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium opacity-60">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: firstWeekdayOffset }).map((_, idx) => (
              <div key={`pad-${idx}`} />
            ))}
            {monthCalendar.map((item) => {
              const isSelected = item.isoDate === dateStr;
              return (
                <button
                  key={item.isoDate}
                  type="button"
                  onClick={() => setDateStr(item.isoDate)}
                  className={`rounded-lg border p-2 flex flex-col items-center gap-1 transition-colors cursor-pointer ${
                    isSelected
                      ? darkMode
                        ? 'bg-[#B91C1C]/20 border-[#B91C1C]'
                        : 'bg-red-50 border-[#B91C1C]'
                      : item.isMajorPhase
                      ? darkMode
                        ? 'bg-[#17171D] border-white/[0.16] hover:border-white/[0.3]'
                        : 'bg-neutral-50 border-neutral-300 hover:border-neutral-400'
                      : darkMode
                      ? 'bg-[#121216] border-white/[0.07] hover:border-white/[0.2]'
                      : 'bg-white border-neutral-200/80 hover:border-neutral-300'
                  }`}
                >
                  <span className="text-[11.5px] font-medium tabular-nums">{item.day}</span>
                  <MoonDiscSvg phaseFraction={item.phaseFraction} size={24} />
                  <span className="text-[10px] opacity-65 tabular-nums">
                    {Math.round(item.illuminationPercent)}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
