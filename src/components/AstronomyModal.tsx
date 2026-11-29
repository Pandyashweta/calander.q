import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Compass,
  Moon,
  Orbit,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  X,
} from 'lucide-react';
import {
  ANNUAL_METEOR_SHOWERS,
  ECLIPSE_CATALOG,
  PLANETARY_EVENTS,
  getDetailedMoon,
  getSolarAlmanac,
} from '../services/astronomyService';
import { MONTH_NAMES, parseDateKey } from '../utils/dateUtils';

interface AstronomyModalProps {
  open: boolean;
  anchorDate: Date;
  locationName?: string;
  lat?: number;
  lng?: number;
  onClose: () => void;
  onJumpToDate: (date: Date) => void;
}

type AstroSection = 'overview' | 'eclipses' | 'meteors' | 'planets';

function formatHumanDate(dateKey: string): string {
  const d = parseDateKey(dateKey);
  const shortMonth = MONTH_NAMES[d.getMonth()]?.slice(0, 3) || '';
  return `${shortMonth} ${d.getDate()}, ${d.getFullYear()}`;
}

/**
 * Renders an astronomically shaped moon disk with a curved elliptical terminator.
 */
const MoonPhaseVisual: React.FC<{ ageDays: number; illuminationPercent: number }> = ({
  ageDays,
  illuminationPercent,
}) => {
  const synodicMonth = 29.53058867;
  const phase = ((ageDays % synodicMonth) + synodicMonth) % synodicMonth / synodicMonth;
  const isWaxing = phase < 0.5;
  // rx varies from 22 (new/full) to 0 (quarter)
  const cosPhase = Math.cos(phase * 2 * Math.PI);
  const rx = Math.abs(cosPhase) * 22;
  const r = 22;
  const cx = 24;
  const cy = 24;

  // Build lit path on a circle of radius r centered at (cx, cy)
  // Top is (cx, cy - r), bottom is (cx, cy + r)
  let litPath = '';
  if (illuminationPercent <= 2) {
    litPath = '';
  } else if (illuminationPercent >= 98) {
    litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r} Z`;
  } else if (isWaxing) {
    // Right limb is lit; terminator curves left (gibbous) or right (crescent)
    const sweepTerminator = cosPhase > 0 ? 0 : 1;
    litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} A ${rx} ${r} 0 0 ${sweepTerminator} ${cx} ${cy - r} Z`;
  } else {
    // Left limb is lit
    const sweepTerminator = cosPhase < 0 ? 0 : 1;
    litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r} A ${rx} ${r} 0 0 ${sweepTerminator} ${cx} ${cy - r} Z`;
  }

  return (
    <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
      <div
        className="absolute inset-0 rounded-full blur-md opacity-25 dark:opacity-35 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(226,232,240,0.6) 0%, rgba(226,232,240,0) 70%)',
        }}
      />
      <svg viewBox="0 0 48 48" className="w-12 h-12 relative z-10 overflow-visible">
        <defs>
          <radialGradient id="lunarSurface" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FAFAF9" />
            <stop offset="65%" stopColor="#E7E5E4" />
            <stop offset="100%" stopColor="#D6D3D1" />
          </radialGradient>
        </defs>
        <circle
          cx={cx}
          cy={cy}
          r={r}
          className="fill-[#E5E5E5] dark:fill-[#1C1B1A]"
          stroke="currentColor"
          strokeOpacity={0.12}
          strokeWidth="1"
        />
        {litPath && <path d={litPath} fill="url(#lunarSurface)" />}
      </svg>
    </div>
  );
};

/**
 * Minimal daylight horizon arc showing sunrise, solar noon, and sunset.
 */
const SolarHorizonArc: React.FC<{
  sunrise: string;
  solarNoon: string;
  sunset: string;
}> = ({ sunrise, solarNoon, sunset }) => (
  <div className="pt-1 pb-2">
    <svg viewBox="0 0 280 76" className="w-full h-[76px] overflow-visible">
      <defs>
        <linearGradient id="daylightArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.65" />
          <stop offset="50%" stopColor="#FBBF24" stopOpacity="1" />
          <stop offset="100%" stopColor="#FB923C" stopOpacity="0.65" />
        </linearGradient>
        <linearGradient id="daylightFillGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Horizon line */}
      <line
        x1="12"
        y1="56"
        x2="268"
        y2="56"
        stroke="currentColor"
        strokeOpacity="0.12"
        strokeWidth="1"
        strokeDasharray="3 3"
      />

      {/* Soft daylight fill under arc */}
      <path
        d="M 28 56 Q 140 -6 252 56 Z"
        fill="url(#daylightFillGrad)"
      />

      {/* Sun path arc */}
      <path
        d="M 28 56 Q 140 -6 252 56"
        fill="none"
        stroke="url(#daylightArcGrad)"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Sunrise, Solar Noon, Sunset markers */}
      <circle cx="28" cy="56" r="3.5" fill="#F59E0B" />
      <circle cx="140" cy="25" r="5" fill="#FBBF24" />
      <circle cx="140" cy="25" r="9" fill="#FBBF24" fillOpacity="0.2" />
      <circle cx="252" cy="56" r="3.5" fill="#FB923C" />

      {/* Noon label */}
      <text
        x="140"
        y="12"
        textAnchor="middle"
        className="fill-[#737373] dark:fill-[#858585] text-[10px]"
      >
        Noon · {solarNoon}
      </text>
    </svg>

    <div className="flex items-center justify-between text-[12px] -mt-1">
      <div className="flex items-center gap-1.5">
        <Sunrise className="w-3.5 h-3.5 text-[#D98E04] dark:text-[#F59E0B]" />
        <span className="text-[#737373] dark:text-[#858585]">Sunrise</span>
        <span className="font-medium text-[#1A1A1A] dark:text-white tabular-nums">{sunrise}</span>
      </div>
      <div className="flex items-center gap-1.5">
        <Sunset className="w-3.5 h-3.5 text-[#EA580C] dark:text-[#FB923C]" />
        <span className="text-[#737373] dark:text-[#858585]">Sunset</span>
        <span className="font-medium text-[#1A1A1A] dark:text-white tabular-nums">{sunset}</span>
      </div>
    </div>
  </div>
);

export const AstronomyModal: React.FC<AstronomyModalProps> = ({
  open,
  anchorDate,
  locationName,
  lat,
  lng,
  onClose,
  onJumpToDate,
}) => {
  const [section, setSection] = useState<AstroSection>('overview');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const moon = useMemo(() => getDetailedMoon(anchorDate), [anchorDate]);
  const solar = useMemo(
    () => getSolarAlmanac(anchorDate, lat ?? 23.0225, lng ?? 72.5714),
    [anchorDate, lat, lng]
  );

  if (!open) return null;

  const dateLabel = `${MONTH_NAMES[anchorDate.getMonth()]} ${anchorDate.getDate()}, ${anchorDate.getFullYear()}`;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/45 dark:bg-black/75 backdrop-blur-[4px] flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Astronomy and Celestial Almanac"
        className="w-full max-w-[780px] max-h-[88vh] bg-white dark:bg-[#0D0D0E] border border-[#E5E5E5] dark:border-white/[0.08] rounded-2xl shadow-[0_32px_80px_-16px_rgba(0,0,0,0.6)] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-7 pt-6 pb-4 flex items-start justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-full bg-black/[0.04] dark:bg-white/[0.06] flex items-center justify-center shrink-0">
              <Moon className="w-4 h-4 text-[#1A1A1A] dark:text-white/85" />
            </div>
            <div className="min-w-0">
              <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-[#1A1A1A] dark:text-white truncate">
                Astronomy &amp; Celestial Almanac
              </h2>
              <p className="text-[12.5px] text-[#737373] dark:text-[#8A8A8E] truncate mt-0.5">
                {dateLabel}
                {locationName ? ` · ${locationName}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close astronomy dialog"
            className="p-2 rounded-full hover:bg-black/[0.05] dark:hover:bg-white/[0.08] text-[#737373] dark:text-[#8A8A8E] hover:text-[#1A1A1A] dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Clean Underline Tabs */}
        <div className="px-7 border-b border-[#EFEFEF] dark:border-white/[0.07] flex items-center gap-6 overflow-x-auto shrink-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {(
            [
              { id: 'overview', label: 'Sun & Moon', icon: Sun },
              { id: 'eclipses', label: `Eclipses (${ECLIPSE_CATALOG.length})`, icon: Orbit },
              { id: 'meteors', label: `Meteor Showers (${ANNUAL_METEOR_SHOWERS.length})`, icon: Sparkles },
              { id: 'planets', label: `Solstices & Planets (${PLANETARY_EVENTS.length})`, icon: Compass },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`relative pb-3 pt-1 text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'text-[#1A1A1A] dark:text-white'
                    : 'text-[#737373] dark:text-[#8A8A8E] hover:text-[#1A1A1A] dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
                {active && (
                  <span className="absolute left-0 right-0 -bottom-px h-[2px] rounded-full bg-[#1A1A1A] dark:bg-white" />
                )}
              </button>
            );
          })}
        </div>

        {/* Content (hidden native scrollbar for clean look) */}
        <div className="flex-1 overflow-y-auto px-7 py-6 [scrollbar-width:thin] [scrollbar-color:rgba(128,128,128,0.25)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-black/15 dark:[&::-webkit-scrollbar-thumb]:bg-white/15">
          {section === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-0 md:divide-x md:divide-[#EFEFEF] dark:md:divide-white/[0.07]">
              {/* Lunar Column */}
              <div className="md:pr-8 space-y-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-[12px] font-medium text-[#737373] dark:text-[#8A8A8E]">
                      Lunar cycle
                    </div>
                    <div className="text-[22px] font-semibold tracking-[-0.025em] text-[#1A1A1A] dark:text-white mt-0.5">
                      {moon.phaseName}
                    </div>
                    <div className="text-[12.5px] text-[#666666] dark:text-[#8A8A8E] mt-0.5 tabular-nums">
                      {moon.illuminationPercent}% lit · Day {moon.ageDays.toFixed(1)} of 29.5
                    </div>
                  </div>

                  <MoonPhaseVisual
                    ageDays={moon.ageDays}
                    illuminationPercent={moon.illuminationPercent}
                  />
                </div>

                <div className="grid grid-cols-2 gap-x-6 gap-y-4 text-[13px] pt-1">
                  <div>
                    <div className="text-[11.5px] text-[#8C8C8C] dark:text-[#71717A]">Moonrise</div>
                    <div className="font-medium text-[#1A1A1A] dark:text-white tabular-nums mt-0.5">
                      {moon.moonrise}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11.5px] text-[#8C8C8C] dark:text-[#71717A]">Moonset</div>
                    <div className="font-medium text-[#1A1A1A] dark:text-white tabular-nums mt-0.5">
                      {moon.moonset}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11.5px] text-[#8C8C8C] dark:text-[#71717A]">
                      Next full moon
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onJumpToDate(parseDateKey(moon.nextFullMoonDate));
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 font-medium text-[#1A1A1A] dark:text-white/90 hover:text-[#185D8F] dark:hover:text-[#60A5FA] transition-colors tabular-nums mt-0.5 cursor-pointer group"
                    >
                      <span>{formatHumanDate(moon.nextFullMoonDate)}</span>
                      <ArrowUpRight className="w-3 h-3 opacity-40 group-hover:opacity-100 transition-opacity" />
                    </button>
                  </div>
                  <div>
                    <div className="text-[11.5px] text-[#8C8C8C] dark:text-[#71717A]">
                      Next new moon
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onJumpToDate(parseDateKey(moon.nextNewMoonDate));
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 font-medium text-[#1A1A1A] dark:text-white/90 hover:text-[#185D8F] dark:hover:text-[#60A5FA] transition-colors tabular-nums mt-0.5 cursor-pointer group"
                    >
                      <span>{formatHumanDate(moon.nextNewMoonDate)}</span>
                      <ArrowUpRight className="w-3 h-3 opacity-40 group-hover:opacity-100 transition-opacity" />
                    </button>
                  </div>
                </div>

                <div className="pt-3.5 border-t border-[#EFEFEF] dark:border-white/[0.06] flex items-center justify-between text-[12.5px]">
                  <span className="text-[#737373] dark:text-[#8A8A8E]">Earth–Moon distance</span>
                  <span className="font-medium text-[#1A1A1A] dark:text-white tabular-nums">
                    {moon.distanceKm.toLocaleString()} km
                  </span>
                </div>
              </div>

              {/* Solar Column */}
              <div className="md:pl-8 space-y-4">
                <div>
                  <div className="text-[12px] font-medium text-[#737373] dark:text-[#8A8A8E]">
                    Daylight &amp; twilight
                  </div>
                  <div className="text-[22px] font-semibold tracking-[-0.025em] text-[#1A1A1A] dark:text-white mt-0.5 tabular-nums">
                    {solar.dayLength} daylight
                  </div>
                  <div className="text-[12.5px] text-[#666666] dark:text-[#8A8A8E] mt-0.5 tabular-nums">
                    {solar.nightLength} of night
                  </div>
                </div>

                <SolarHorizonArc
                  sunrise={solar.sunrise}
                  solarNoon={solar.solarNoon}
                  sunset={solar.sunset}
                />

                <div className="pt-3 border-t border-[#EFEFEF] dark:border-white/[0.06] space-y-2 text-[12.5px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#737373] dark:text-[#8A8A8E]">Morning golden hour</span>
                    <span className="text-[#1A1A1A] dark:text-white/90 tabular-nums">
                      {solar.goldenHourMorning}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#737373] dark:text-[#8A8A8E]">Evening golden hour</span>
                    <span className="text-[#1A1A1A] dark:text-white/90 tabular-nums">
                      {solar.goldenHourEvening}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#737373] dark:text-[#8A8A8E]">Civil twilight</span>
                    <span className="text-[#1A1A1A] dark:text-white/90 tabular-nums">
                      {solar.civilTwilightDawn} – {solar.civilTwilightDusk}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#737373] dark:text-[#8A8A8E]">Astronomical twilight</span>
                    <span className="text-[#1A1A1A] dark:text-white/90 tabular-nums">
                      {solar.astronomicalTwilightDawn} – {solar.astronomicalTwilightDusk}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {section === 'eclipses' && (
            <div className="divide-y divide-[#EFEFEF] dark:divide-white/[0.06]">
              {ECLIPSE_CATALOG.map((ecl) => (
                <div
                  key={ecl.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span className="text-[14px] font-medium text-[#1A1A1A] dark:text-white">
                        {ecl.name}
                      </span>
                      <span className="text-[12px] text-[#737373] dark:text-[#8A8A8E] tabular-nums">
                        {formatHumanDate(ecl.dateKey)}
                      </span>
                    </div>
                    <div className="text-[12.5px] text-[#525252] dark:text-[#A1A1AA]">
                      Peak {ecl.peakUtc} · {ecl.duration} · {ecl.visibilityRegions}
                    </div>
                    <div className="text-[12px] text-[#737373] dark:text-[#71717A]">
                      {ecl.localVisibilityNote}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onJumpToDate(parseDateKey(ecl.dateKey));
                      onClose();
                    }}
                    className="px-3.5 py-1.5 rounded-full bg-black/[0.05] dark:bg-white/[0.07] hover:bg-black/[0.1] dark:hover:bg-white/[0.14] text-[12px] font-medium text-[#1A1A1A] dark:text-white transition-colors shrink-0 self-start sm:self-center cursor-pointer"
                  >
                    View on Calendar
                  </button>
                </div>
              ))}
            </div>
          )}

          {section === 'meteors' && (
            <div className="divide-y divide-[#EFEFEF] dark:divide-white/[0.06]">
              {ANNUAL_METEOR_SHOWERS.map((sh) => (
                <div
                  key={sh.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span className="text-[14px] font-medium text-[#1A1A1A] dark:text-white">
                        {sh.name}
                      </span>
                      <span className="text-[12px] font-medium text-[#D98E04] dark:text-[#FBBF24] tabular-nums">
                        ~{sh.expectedZhr}/hr
                      </span>
                    </div>
                    <div className="text-[12.5px] text-[#525252] dark:text-[#A1A1AA]">
                      Peak {sh.peakNight} · Active {sh.activePeriod}
                    </div>
                    <div className="text-[12px] text-[#737373] dark:text-[#71717A]">
                      Radiant in {sh.radiantConstellation} · Best {sh.bestViewingHours} ·{' '}
                      {sh.visibilityNote}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onJumpToDate(parseDateKey(sh.peakDateKey));
                      onClose();
                    }}
                    className="px-3.5 py-1.5 rounded-full bg-black/[0.05] dark:bg-white/[0.07] hover:bg-black/[0.1] dark:hover:bg-white/[0.14] text-[12px] font-medium text-[#1A1A1A] dark:text-white transition-colors shrink-0 self-start sm:self-center cursor-pointer tabular-nums"
                  >
                    {formatHumanDate(sh.peakDateKey)}
                  </button>
                </div>
              ))}
            </div>
          )}

          {section === 'planets' && (
            <div className="divide-y divide-[#EFEFEF] dark:divide-white/[0.06]">
              {PLANETARY_EVENTS.map((ev) => (
                <div
                  key={ev.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span className="text-[14px] font-medium text-[#1A1A1A] dark:text-white">
                        {ev.title}
                      </span>
                      <span className="text-[12px] text-[#737373] dark:text-[#8A8A8E] tabular-nums">
                        {formatHumanDate(ev.dateKey)}
                      </span>
                    </div>
                    <p className="text-[12.5px] text-[#525252] dark:text-[#A1A1AA]">
                      {ev.description}
                    </p>
                    <p className="text-[12px] text-[#737373] dark:text-[#71717A]">{ev.viewingTip}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onJumpToDate(parseDateKey(ev.dateKey));
                      onClose();
                    }}
                    className="px-3.5 py-1.5 rounded-full bg-black/[0.05] dark:bg-white/[0.07] hover:bg-black/[0.1] dark:hover:bg-white/[0.14] text-[12px] font-medium text-[#1A1A1A] dark:text-white transition-colors shrink-0 self-start sm:self-center cursor-pointer"
                  >
                    Jump to Date
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
