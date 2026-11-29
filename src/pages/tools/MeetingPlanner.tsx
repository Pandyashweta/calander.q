import React, { useMemo, useState } from 'react';
import { Check, Copy, Plus, X } from 'lucide-react';
import { TOOLS_BY_SLUG } from '../../services/tools/toolsRegistry';
import { formatISODate } from '../../services/tools/dateService';
import {
  GLOBAL_CITIES,
  GlobalCityTz,
  buildMeetingOverlapMatrix,
} from '../../services/tools/timezoneService';
import { PublicToolsNavigationProps, ToolLayout } from '../../components/tools/ToolLayout';

const DEFAULT_CITY_IDS = ['nyc', 'london', 'mumbai', 'tokyo'];

export const MeetingPlannerPage: React.FC<PublicToolsNavigationProps> = (navProps) => {
  const { darkMode } = navProps;
  const tool = TOOLS_BY_SLUG['meeting-planner'];

  const [selectedCityIds, setSelectedCityIds] = useState<string[]>(DEFAULT_CITY_IDS);
  const [dateStr, setDateStr] = useState<string>(() => formatISODate(new Date()));
  const [durationMinutes, setDurationMinutes] = useState<number>(60);
  const [cityToAdd, setCityToAdd] = useState<string>('');
  const [selectedUtcHour, setSelectedUtcHour] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const selectedCities: GlobalCityTz[] = useMemo(
    () =>
      selectedCityIds
        .map((id) => GLOBAL_CITIES.find((c) => c.id === id))
        .filter((c): c is GlobalCityTz => Boolean(c)),
    [selectedCityIds]
  );

  const matrix = useMemo(
    () => buildMeetingOverlapMatrix(selectedCities, dateStr, durationMinutes),
    [selectedCities, dateStr, durationMinutes]
  );

  const bestRow = useMemo(() => {
    if (matrix.length === 0) return null;
    return [...matrix].sort((a, b) => b.score - a.score)[0];
  }, [matrix]);

  const activeRow =
    matrix.find((r) => r.utcHour === selectedUtcHour) || bestRow || null;

  const availableToAdd = useMemo(
    () => GLOBAL_CITIES.filter((c) => !selectedCityIds.includes(c.id)),
    [selectedCityIds]
  );

  const handleAddCity = (id: string) => {
    if (!id || selectedCityIds.includes(id) || selectedCityIds.length >= 8) return;
    setSelectedCityIds((prev) => [...prev, id]);
    setCityToAdd('');
  };

  const handleCopyInvite = async () => {
    if (!activeRow) return;
    const lines = [
      `Proposed Meeting (${dateStr}, ${durationMinutes} min):`,
      ...activeRow.citySlots.map(
        (s) =>
          `• ${s.cityName} (${s.offsetLabel}): ${s.startLabel} – ${s.endLabel}${
            s.dayShift > 0 ? ' (+1 day)' : s.dayShift < 0 ? ' (-1 day)' : ''
          }`
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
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
            <label htmlFor="mp-date" className={labelClass}>
              Meeting date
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
            <label htmlFor="mp-dur" className={labelClass}>
              Meeting duration
            </label>
            <select
              id="mp-dur"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className={inputClass}
            >
              <option value={15}>15 minutes</option>
              <option value={30}>30 minutes</option>
              <option value={45}>45 minutes</option>
              <option value={60}>1 hour</option>
              <option value={90}>1 hour 30 minutes</option>
              <option value={120}>2 hours</option>
            </select>
          </div>

          <div>
            <label htmlFor="mp-add" className={labelClass}>
              Add participant city ({selectedCities.length}/8)
            </label>
            <div className="flex gap-2">
              <select
                id="mp-add"
                value={cityToAdd}
                onChange={(e) => setCityToAdd(e.target.value)}
                className={inputClass}
              >
                <option value="">Choose a city...</option>
                {availableToAdd.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.city}, {c.country}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => handleAddCity(cityToAdd)}
                disabled={!cityToAdd}
                className={`px-3 rounded-lg border shrink-0 cursor-pointer disabled:opacity-40 ${
                  darkMode
                    ? 'bg-white/[0.06] border-white/[0.12] text-white hover:bg-white/[0.12]'
                    : 'bg-neutral-100 border-neutral-200 text-neutral-800 hover:bg-neutral-200'
                }`}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Active city chips */}
        <div className="flex flex-wrap items-center gap-2">
          {selectedCities.map((c) => (
            <span
              key={c.id}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[13px] ${
                darkMode
                  ? 'bg-[#16161B] border-white/[0.1] text-neutral-200'
                  : 'bg-neutral-50 border-neutral-200 text-neutral-800'
              }`}
            >
              <span>{c.city}</span>
              {selectedCities.length > 2 && (
                <button
                  type="button"
                  onClick={() =>
                    setSelectedCityIds((prev) => prev.filter((id) => id !== c.id))
                  }
                  aria-label={`Remove ${c.city}`}
                  className="opacity-60 hover:opacity-100 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </span>
          ))}
        </div>

        {/* Highlighted selected/best slot summary */}
        {activeRow && (
          <div
            className={`rounded-xl border p-5 ${
              darkMode
                ? 'bg-[#141418] border-white/[0.12]'
                : 'bg-neutral-50 border-neutral-200'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
              <div>
                <div
                  className={`text-[11.5px] font-medium uppercase tracking-[0.06em] ${
                    darkMode ? 'text-neutral-400' : 'text-neutral-500'
                  }`}
                >
                  {selectedUtcHour === null ? 'Recommended best overlap' : 'Selected meeting slot'} ·{' '}
                  {String(activeRow.utcHour).padStart(2, '0')}:00 UTC
                </div>
                <div
                  className={`text-[14px] mt-0.5 ${
                    activeRow.allBusiness
                      ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                      : activeRow.allReasonable
                      ? 'text-amber-600 dark:text-amber-400 font-medium'
                      : darkMode
                      ? 'text-neutral-300'
                      : 'text-neutral-700'
                  }`}
                >
                  {activeRow.allBusiness
                    ? 'All participants are inside standard 09:00–17:00 business hours.'
                    : activeRow.allReasonable
                    ? 'Fits inside standard + extended hours (07:00–21:00) for everyone.'
                    : 'Best available compromise across wide time-zone spans.'}
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyInvite}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13px] font-medium cursor-pointer transition-colors ${
                  darkMode
                    ? 'bg-white text-neutral-950 hover:bg-neutral-200'
                    : 'bg-neutral-900 text-white hover:bg-neutral-800'
                }`}
              >
                {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied details' : 'Copy meeting details'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {activeRow.citySlots.map((slot) => (
                <div
                  key={slot.cityId}
                  className={`rounded-lg border px-3 py-2.5 ${
                    darkMode
                      ? 'bg-[#0F0F13] border-white/[0.08]'
                      : 'bg-white border-neutral-200'
                  }`}
                >
                  <div className="text-[12px] font-medium opacity-70">{slot.cityName}</div>
                  <div className="text-[14.5px] font-semibold tabular-nums mt-0.5">
                    {slot.startLabel} – {slot.endLabel}
                  </div>
                  <div className="text-[11px] opacity-60 mt-0.5">
                    {slot.offsetLabel}
                    {slot.dayShift !== 0
                      ? ` · ${slot.dayShift > 0 ? '+1d' : `${slot.dayShift}d`}`
                      : ''}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 text-[12px]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500/80" />
            <span className={darkMode ? 'text-neutral-300' : 'text-neutral-600'}>
              Working hours (09:00–17:00)
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-500/80" />
            <span className={darkMode ? 'text-neutral-300' : 'text-neutral-600'}>
              Extended hours (07:00–09:00, 17:00–21:00)
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-neutral-400/50" />
            <span className={darkMode ? 'text-neutral-300' : 'text-neutral-600'}>
              Overnight / unavailable
            </span>
          </span>
        </div>

        {/* 24-Hour Comparison Table */}
        <div
          className={`rounded-xl border overflow-x-auto ${
            darkMode ? 'border-white/[0.1]' : 'border-neutral-200'
          }`}
        >
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr
                className={`border-b ${
                  darkMode
                    ? 'bg-[#151519] border-white/[0.09] text-neutral-300'
                    : 'bg-neutral-50 border-neutral-200 text-neutral-600'
                }`}
              >
                <th className="py-2.5 px-3 font-medium whitespace-nowrap">UTC</th>
                {selectedCities.map((c) => (
                  <th key={c.id} className="py-2.5 px-3 font-medium whitespace-nowrap">
                    {c.city}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody
              className={`divide-y ${
                darkMode ? 'divide-white/[0.06]' : 'divide-neutral-100'
              }`}
            >
              {matrix.map((row) => {
                const isSelected = activeRow?.utcHour === row.utcHour;
                return (
                  <tr
                    key={row.utcHour}
                    onClick={() => setSelectedUtcHour(row.utcHour)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? darkMode
                          ? 'bg-white/[0.09]'
                          : 'bg-neutral-100'
                        : darkMode
                        ? 'hover:bg-white/[0.04]'
                        : 'hover:bg-neutral-50'
                    }`}
                  >
                    <td className="py-2 px-3 font-mono text-[12px] whitespace-nowrap tabular-nums">
                      {String(row.utcHour).padStart(2, '0')}:00
                    </td>
                    {row.citySlots.map((slot) => {
                      const cellStyle =
                        slot.suitability === 'ideal'
                          ? darkMode
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-emerald-50 text-emerald-800'
                          : slot.suitability === 'stretched'
                          ? darkMode
                            ? 'bg-amber-500/12 text-amber-300'
                            : 'bg-amber-50 text-amber-800'
                          : darkMode
                          ? 'text-neutral-500'
                          : 'text-neutral-400';

                      return (
                        <td
                          key={slot.cityId}
                          className={`py-2 px-3 whitespace-nowrap tabular-nums ${cellStyle}`}
                        >
                          {slot.startLabel}
                          {slot.dayShift !== 0 && (
                            <span className="ml-1 text-[10.5px] opacity-75">
                              ({slot.dayShift > 0 ? '+1d' : `${slot.dayShift}d`})
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </ToolLayout>
  );
};
