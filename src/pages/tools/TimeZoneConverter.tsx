import React, { useEffect, useMemo, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { TOOLS_BY_SLUG } from '../../services/tools/toolsRegistry';
import { formatISODate } from '../../services/tools/dateService';
import {
  GLOBAL_CITIES,
  formatInstantInZone,
  getAllIanaTimeZones,
  getTimeZoneOffsetMinutes,
  wallClockToUtcInstant,
} from '../../services/tools/timezoneService';
import { PublicToolsNavigationProps, ToolLayout } from '../../components/tools/ToolLayout';
import { CalculatorResult } from '../../components/tools/CalculatorResult';

export const TimeZoneConverterPage: React.FC<PublicToolsNavigationProps> = (navProps) => {
  const { darkMode } = navProps;
  const tool = TOOLS_BY_SLUG['time-zone-converter'];

  const allIana = useMemo(() => getAllIanaTimeZones(), []);

  const [sourceTz, setSourceTz] = useState<string>(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York';
    } catch {
      return 'America/New_York';
    }
  });
  const [dateStr, setDateStr] = useState<string>(() => formatISODate(new Date()));
  const [timeStr, setTimeStr] = useState<string>('10:00');
  const [targetZones, setTargetZones] = useState<string[]>([
    'UTC',
    'America/New_York',
    'Europe/London',
    'Asia/Kolkata',
    'Asia/Tokyo',
  ]);
  const [addZoneQuery, setAddZoneQuery] = useState<string>('');
  const [liveNow, setLiveNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setLiveNow(new Date()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const instant = useMemo(
    () => wallClockToUtcInstant(dateStr, timeStr, sourceTz),
    [dateStr, timeStr, sourceTz]
  );

  const sourceOffset = useMemo(
    () => (instant ? getTimeZoneOffsetMinutes(sourceTz, instant) : 0),
    [sourceTz, instant]
  );

  const sourceSnap = useMemo(
    () => (instant ? formatInstantInZone(instant, sourceTz, dateStr, sourceOffset) : null),
    [instant, sourceTz, dateStr, sourceOffset]
  );

  const convertedZones = useMemo(() => {
    if (!instant) return [];
    return targetZones.map((tz) => {
      const city = GLOBAL_CITIES.find((c) => c.timezone === tz);
      return {
        tz,
        cityLabel: city ? `${city.city}, ${city.country}` : tz,
        snap: formatInstantInZone(instant, tz, dateStr, sourceOffset),
        live: formatInstantInZone(liveNow, tz),
      };
    });
  }, [instant, targetZones, dateStr, sourceOffset, liveNow]);

  const matchingAddOptions = useMemo(() => {
    const q = addZoneQuery.trim().toLowerCase();
    const cityMatches = GLOBAL_CITIES.filter(
      (c) =>
        !targetZones.includes(c.timezone) &&
        (!q || `${c.city} ${c.country} ${c.timezone}`.toLowerCase().includes(q))
    ).map((c) => ({ tz: c.timezone, label: `${c.city}, ${c.country} (${c.timezone})` }));

    if (q.length >= 2) {
      const existing = new Set(cityMatches.map((x) => x.tz));
      const ianaExtra = allIana
        .filter((tz) => !targetZones.includes(tz) && !existing.has(tz) && tz.toLowerCase().includes(q))
        .slice(0, 12)
        .map((tz) => ({ tz, label: tz }));
      return [...cityMatches, ...ianaExtra].slice(0, 14);
    }
    return cityMatches.slice(0, 10);
  }, [addZoneQuery, targetZones, allIana]);

  const addZone = (tz: string) => {
    if (!targetZones.includes(tz)) {
      setTargetZones((prev) => [...prev, tz]);
    }
    setAddZoneQuery('');
  };

  const inputClass = `w-full px-3.5 py-2.5 rounded-lg border text-[14px] outline-none transition-colors ${
    darkMode
      ? 'bg-[#16161B] border-white/[0.12] text-white focus:border-white/[0.3]'
      : 'bg-white border-neutral-200 text-neutral-900 focus:border-neutral-400'
  }`;

  const labelClass = `block text-[12.5px] font-medium mb-1.5 ${
    darkMode ? 'text-neutral-300' : 'text-neutral-700'
  }`;

  const copySummary = convertedZones
    .map((z) => `${z.cityLabel}: ${z.snap.localTime12} (${z.snap.localDateFormatted}, ${z.snap.offsetLabel})`)
    .join('\n');

  return (
    <ToolLayout tool={tool} {...navProps}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-6">
            <label htmlFor="tz-source" className={labelClass}>
              Source time zone (city or IANA)
            </label>
            <select
              id="tz-source"
              value={sourceTz}
              onChange={(e) => setSourceTz(e.target.value)}
              className={inputClass}
            >
              <optgroup label="Popular Cities">
                {GLOBAL_CITIES.map((c) => (
                  <option key={c.id} value={c.timezone}>
                    {c.city}, {c.country} - {c.timezone}
                  </option>
                ))}
              </optgroup>
              <optgroup label="All IANA Time Zones">
                {allIana.map((tz) => (
                  <option key={`iana-${tz}`} value={tz}>
                    {tz}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="tz-date" className={labelClass}>
              Date
            </label>
            <input
              id="tz-date"
              type="date"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="tz-time" className={labelClass}>
              Local time
            </label>
            <input
              id="tz-time"
              type="time"
              value={timeStr}
              onChange={(e) => setTimeStr(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        {/* Add destination zone */}
        <div className="relative max-w-[460px]">
          <label htmlFor="tz-add" className={labelClass}>
            Add a destination city or IANA time zone
          </label>
          <input
            id="tz-add"
            type="text"
            value={addZoneQuery}
            onChange={(e) => setAddZoneQuery(e.target.value)}
            placeholder="Search Sydney, Dubai, Berlin, America/Chicago..."
            className={inputClass}
          />
          {addZoneQuery.trim().length > 0 && matchingAddOptions.length > 0 && (
            <div
              className={`absolute left-0 right-0 mt-1 rounded-xl border shadow-lg z-20 max-h-[220px] overflow-y-auto divide-y ${
                darkMode
                  ? 'bg-[#17171C] border-white/[0.14] divide-white/[0.06]'
                  : 'bg-white border-neutral-200 divide-neutral-100'
              }`}
            >
              {matchingAddOptions.map((opt) => (
                <button
                  key={opt.tz}
                  type="button"
                  onClick={() => addZone(opt.tz)}
                  className={`w-full px-3.5 py-2.5 text-left text-[13.5px] flex items-center justify-between cursor-pointer ${
                    darkMode ? 'hover:bg-white/[0.06] text-neutral-100' : 'hover:bg-neutral-50 text-neutral-900'
                  }`}
                >
                  <span>{opt.label}</span>
                  <Plus className="w-3.5 h-3.5 opacity-60" />
                </button>
              ))}
            </div>
          )}
        </div>

        {!instant || !sourceSnap ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-[13.5px] text-red-500">
            Enter a valid date and time.
          </div>
        ) : (
          <CalculatorResult
            title={`Source: ${sourceTz} (${sourceSnap.offsetLabel}${
              sourceSnap.dstActive ? ' · DST active' : ''
            })`}
            primaryValue={`${sourceSnap.localTime12} · ${sourceSnap.localDateFormatted}`}
            subtitle={`24-hour time: ${sourceSnap.localTime24} · Comparing ${convertedZones.length} destination zones`}
            copyText={`Source (${sourceTz}): ${sourceSnap.localTime12} ${sourceSnap.localDateFormatted}\n${copySummary}`}
            onReset={() => {
              setDateStr(formatISODate(new Date()));
              setTimeStr('10:00');
              setTargetZones(['UTC', 'America/New_York', 'Europe/London', 'Asia/Kolkata', 'Asia/Tokyo']);
            }}
            darkMode={darkMode}
          >
            <div className="space-y-2.5">
              {convertedZones.map(({ tz, cityLabel, snap, live }) => (
                <div
                  key={tz}
                  className={`rounded-lg border px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    darkMode
                      ? 'bg-[#101014] border-white/[0.08]'
                      : 'bg-white border-neutral-200/80'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[14.5px] font-semibold ${
                          darkMode ? 'text-white' : 'text-neutral-900'
                        }`}
                      >
                        {cityLabel}
                      </span>
                      <span
                        className={`text-[11.5px] font-mono px-1.5 py-0.5 rounded ${
                          darkMode
                            ? 'bg-white/[0.06] text-neutral-300'
                            : 'bg-neutral-100 text-neutral-700'
                        }`}
                      >
                        {snap.offsetLabel}
                      </span>
                      {snap.dstActive && (
                        <span className="text-[11px] font-medium px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400">
                          DST
                        </span>
                      )}
                      {snap.dayDiffFromSource !== 0 && (
                        <span className="text-[11px] font-medium px-1.5 py-0.5 rounded bg-[#B91C1C]/15 text-[#B91C1C] dark:text-red-400">
                          {snap.dayDiffFromSource > 0
                            ? `+${snap.dayDiffFromSource} day`
                            : `${snap.dayDiffFromSource} day`}
                        </span>
                      )}
                    </div>
                    <div
                      className={`text-[12px] mt-1 ${
                        darkMode ? 'text-neutral-400' : 'text-neutral-500'
                      }`}
                    >
                      {tz} · Live now: {live.localTime12} ({snap.hourDiffFromSource >= 0 ? '+' : ''}
                      {snap.hourDiffFromSource}h vs source)
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <div
                        className={`text-[18px] font-semibold tabular-nums ${
                          darkMode ? 'text-white' : 'text-neutral-950'
                        }`}
                      >
                        {snap.localTime12}
                      </div>
                      <div
                        className={`text-[12px] tabular-nums ${
                          darkMode ? 'text-neutral-400' : 'text-neutral-500'
                        }`}
                      >
                        {snap.localDateFormatted} ({snap.localTime24})
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setTargetZones((prev) => prev.filter((z) => z !== tz))}
                      aria-label={`Remove ${tz}`}
                      className={`p-1.5 rounded-md cursor-pointer ${
                        darkMode
                          ? 'text-neutral-500 hover:text-white hover:bg-white/[0.08]'
                          : 'text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100'
                      }`}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </CalculatorResult>
        )}
      </div>
    </ToolLayout>
  );
};
