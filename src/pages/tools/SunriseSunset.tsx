import React, { useMemo, useState } from 'react';
import { TOOLS_BY_SLUG } from '../../services/tools/toolsRegistry';
import { formatISODate, parseISODateStrict } from '../../services/tools/dateService';
import {
  GLOBAL_CITIES,
  formatUtcOffset,
  getTimeZoneOffsetMinutes,
} from '../../services/tools/timezoneService';
import {
  calculateSolarDay,
  getSeasonalSolarComparison,
} from '../../services/tools/astronomyToolService';
import { PublicToolsNavigationProps, ToolLayout } from '../../components/tools/ToolLayout';
import { CalculatorResult, ResultStatGrid } from '../../components/tools/CalculatorResult';

export const SunriseSunsetPage: React.FC<PublicToolsNavigationProps> = (navProps) => {
  const { darkMode } = navProps;
  const tool = TOOLS_BY_SLUG['sunrise-sunset'];

  const [cityId, setCityId] = useState<string>('nyc');
  const [dateStr, setDateStr] = useState<string>(() => formatISODate(new Date()));
  const [customMode, setCustomMode] = useState<boolean>(false);
  const [lat, setLat] = useState<number>(40.7128);
  const [lng, setLng] = useState<number>(-74.006);
  const [customOffsetHours, setCustomOffsetHours] = useState<number>(-5);

  const selectedCity = useMemo(
    () => GLOBAL_CITIES.find((c) => c.id === cityId) || GLOBAL_CITIES[1],
    [cityId]
  );

  const effectiveLat = customMode ? lat : selectedCity.lat;
  const effectiveLng = customMode ? lng : selectedCity.lng;

  const effectiveTzOffsetMinutes = useMemo(() => {
    if (customMode) return Math.round(customOffsetHours * 60);
    const d = parseISODateStrict(dateStr) || new Date();
    const utcMidday = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 12, 0, 0));
    return getTimeZoneOffsetMinutes(selectedCity.timezone, utcMidday);
  }, [customMode, customOffsetHours, dateStr, selectedCity]);

  const solar = useMemo(
    () => calculateSolarDay(dateStr, effectiveLat, effectiveLng, effectiveTzOffsetMinutes),
    [dateStr, effectiveLat, effectiveLng, effectiveTzOffsetMinutes]
  );

  const parsedYear = useMemo(
    () => (parseISODateStrict(dateStr) || new Date()).getFullYear(),
    [dateStr]
  );

  const seasonal = useMemo(
    () => getSeasonalSolarComparison(parsedYear, effectiveLat, effectiveLng, effectiveTzOffsetMinutes),
    [parsedYear, effectiveLat, effectiveLng, effectiveTzOffsetMinutes]
  );

  const handleCitySelect = (id: string) => {
    if (id === 'CUSTOM') {
      setCustomMode(true);
      return;
    }
    setCustomMode(false);
    setCityId(id);
    const c = GLOBAL_CITIES.find((x) => x.id === id);
    if (c) {
      setLat(c.lat);
      setLng(c.lng);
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
      <div className="space-y-7">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ss-city" className={labelClass}>
              Location (city or custom coordinates)
            </label>
            <select
              id="ss-city"
              value={customMode ? 'CUSTOM' : cityId}
              onChange={(e) => handleCitySelect(e.target.value)}
              className={inputClass}
            >
              {GLOBAL_CITIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.city}, {c.country} ({c.lat.toFixed(2)}°, {c.lng.toFixed(2)}°)
                </option>
              ))}
              <option value="CUSTOM">Custom Latitude / Longitude</option>
            </select>
          </div>

          <div>
            <label htmlFor="ss-date" className={labelClass}>
              Date
            </label>
            <input
              id="ss-date"
              type="date"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        {customMode && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="ss-lat" className={labelClass}>
                Latitude (-90 to 90)
              </label>
              <input
                id="ss-lat"
                type="number"
                step="0.01"
                min={-90}
                max={90}
                value={lat}
                onChange={(e) => setLat(Number(e.target.value))}
                className={`${inputClass} tabular-nums`}
              />
            </div>
            <div>
              <label htmlFor="ss-lng" className={labelClass}>
                Longitude (-180 to 180)
              </label>
              <input
                id="ss-lng"
                type="number"
                step="0.01"
                min={-180}
                max={180}
                value={lng}
                onChange={(e) => setLng(Number(e.target.value))}
                className={`${inputClass} tabular-nums`}
              />
            </div>
            <div>
              <label htmlFor="ss-tz" className={labelClass}>
                UTC offset (hours, e.g. 5.5 or -5)
              </label>
              <input
                id="ss-tz"
                type="number"
                step="0.5"
                min={-12}
                max={14}
                value={customOffsetHours}
                onChange={(e) => setCustomOffsetHours(Number(e.target.value))}
                className={`${inputClass} tabular-nums`}
              />
            </div>
          </div>
        )}

        {'error' in solar ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-[13.5px] text-red-500">
            {solar.error}
          </div>
        ) : (
          <CalculatorResult
            title={`${
              customMode ? `${effectiveLat.toFixed(2)}°, ${effectiveLng.toFixed(2)}°` : `${selectedCity.city}, ${selectedCity.country}`
            } · ${formatUtcOffset(effectiveTzOffsetMinutes)}`}
            primaryValue={
              solar.polarState === 'normal'
                ? `${solar.sunrise} - ${solar.sunset}`
                : solar.polarState === 'polar-day'
                ? 'Polar Day (Midnight Sun - 24h daylight)'
                : 'Polar Night (Sun stays below horizon)'
            }
            subtitle={`Day length: ${solar.dayLength} · Solar noon: ${solar.solarNoon} · Solar declination: ${solar.solarDeclinationDeg}°`}
            copyText={`Sunrise: ${solar.sunrise}, Sunset: ${solar.sunset}, Solar Noon: ${solar.solarNoon}, Day Length: ${solar.dayLength} (${solar.isoDate})`}
            onReset={() => {
              setCustomMode(false);
              setCityId('nyc');
              setDateStr(formatISODate(new Date()));
            }}
            darkMode={darkMode}
          >
            <div className="space-y-5">
              <ResultStatGrid
                darkMode={darkMode}
                items={[
                  { label: 'Sunrise', value: solar.sunrise },
                  { label: 'Sunset', value: solar.sunset },
                  { label: 'Solar noon', value: solar.solarNoon },
                  { label: 'Day length', value: solar.dayLength },
                ]}
              />

              {/* Twilight & Photography Light Windows */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div
                  className={`rounded-lg border p-4 space-y-2 ${
                    darkMode
                      ? 'bg-[#101014] border-white/[0.08]'
                      : 'bg-white border-neutral-200/80'
                  }`}
                >
                  <div className="text-[13px] font-semibold">Twilight phases</div>
                  <div className="space-y-1.5 text-[13px] tabular-nums">
                    <div className="flex justify-between gap-2">
                      <span className="opacity-70">Civil twilight (-6°)</span>
                      <span>
                        {solar.civilDawn} / {solar.civilDusk}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="opacity-70">Nautical twilight (-12°)</span>
                      <span>
                        {solar.nauticalDawn} / {solar.nauticalDusk}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="opacity-70">Astronomical (-18°)</span>
                      <span>
                        {solar.astronomicalDawn} / {solar.astronomicalDusk}
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  className={`rounded-lg border p-4 space-y-2 ${
                    darkMode
                      ? 'bg-[#101014] border-white/[0.08]'
                      : 'bg-white border-neutral-200/80'
                  }`}
                >
                  <div className="text-[13px] font-semibold">Golden &amp; Blue hour</div>
                  <div className="space-y-1.5 text-[13px] tabular-nums">
                    <div className="flex justify-between gap-2">
                      <span className="opacity-70">Morning Golden Hour</span>
                      <span>{solar.morningGoldenHour}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="opacity-70">Evening Golden Hour</span>
                      <span>{solar.eveningGoldenHour}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="opacity-70">Morning Blue Hour</span>
                      <span>{solar.morningBlueHour}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="opacity-70">Evening Blue Hour</span>
                      <span>{solar.eveningBlueHour}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CalculatorResult>
        )}

        {/* Seasonal comparison */}
        <div className="space-y-3">
          <h3
            className={`text-[15.5px] font-semibold ${
              darkMode ? 'text-white' : 'text-neutral-900'
            }`}
          >
            Seasonal comparison ({parsedYear} equinoxes &amp; solstices)
          </h3>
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
                      ? 'bg-[#151519] border-white/[0.08] text-neutral-300'
                      : 'bg-neutral-50 border-neutral-200 text-neutral-600'
                  }`}
                >
                  <th className="py-2.5 px-4 font-medium">Season</th>
                  <th className="py-2.5 px-4 font-medium">Date</th>
                  <th className="py-2.5 px-4 font-medium">Sunrise</th>
                  <th className="py-2.5 px-4 font-medium">Sunset</th>
                  <th className="py-2.5 px-4 font-medium">Day length</th>
                </tr>
              </thead>
              <tbody
                className={`divide-y ${
                  darkMode ? 'divide-white/[0.06]' : 'divide-neutral-100'
                }`}
              >
                {seasonal.map((row) => (
                  <tr
                    key={row.label}
                    onClick={() => setDateStr(row.isoDate)}
                    className={`cursor-pointer ${
                      darkMode ? 'hover:bg-white/[0.04]' : 'hover:bg-neutral-50'
                    }`}
                  >
                    <td className="py-2.5 px-4 font-medium">{row.label}</td>
                    <td className="py-2.5 px-4 font-mono text-[12px] opacity-75">{row.isoDate}</td>
                    <td className="py-2.5 px-4 tabular-nums">{row.sunrise}</td>
                    <td className="py-2.5 px-4 tabular-nums">{row.sunset}</td>
                    <td className="py-2.5 px-4 tabular-nums font-medium">{row.dayLength}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
};
