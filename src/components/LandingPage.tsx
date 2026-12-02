import React, { useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { ArrowRight, Calendar } from 'lucide-react';
import { WORLD_CALENDAR_SYSTEMS } from '../data/worldCalendars';

interface LandingPageProps {
  onOpenCalendar: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenCalendar }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <div className="h-dvh overflow-hidden flex flex-col justify-between website-dark bg-[#0A0908] text-[#F5F5F4] selection:bg-white selection:text-[#0A0908]">
        {/* ==================== TOP NAVIGATION ==================== */}
        <header className="shrink-0 z-40 h-[58px] bg-[#0A0908]/92 backdrop-blur-md border-b border-white/[0.06]">
          <div className="max-w-[1120px] mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2.5 text-[15px] font-semibold tracking-[-0.02em] text-white whitespace-nowrap shrink-0 select-none">
              <img
                src="/android-chrome-192x192.png"
                alt=""
                className="w-5 h-5 object-contain shrink-0"
              />
              <span className="font-display">
                Calander<span className="text-[#B91C1C]">.Q</span>
              </span>
            </div>

            <motion.button
              type="button"
              onClick={onOpenCalendar}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
              className="inline-flex items-center justify-center h-[36px] px-4 rounded-[8px] bg-white/[0.08] hover:bg-white text-white hover:text-[#0A0908] text-[13.5px] font-medium cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            >
              Open Calendar
            </motion.button>
          </div>
        </header>

        {/* ==================== SINGLE HOME PAGE HERO ==================== */}
        <main className="relative flex-1 min-h-0 flex items-center overflow-hidden">
          <div className="w-full max-w-[1120px] mx-auto px-5 sm:px-8 py-4 sm:py-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
              {/* Left Column: Copy & Open Calendar CTA */}
              <motion.div
                initial={{ opacity: 0.001, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                className="lg:col-span-6 flex flex-col justify-center"
              >
                <h1 className="font-display text-[36px] sm:text-[50px] font-semibold tracking-[-0.03em] leading-[1.06] text-white [text-wrap:balance]">
                  Your universal calendar, right in the browser.
                </h1>

                <p className="mt-4 text-[15.5px] sm:text-[16px] text-[#A19F9A] leading-[1.55] max-w-[440px]">
                  {WORLD_CALENDAR_SYSTEMS.length} curated world calendars, regional holidays,
                  Gujarati Panchang, Agenda &amp; Focus Timer—with zero account required.
                </p>

                <div className="mt-8 space-y-3.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={onOpenCalendar}
                      className="h-[46px] px-6 rounded-[8px] bg-white hover:bg-[#E7E5E4] text-[#0A0908] text-[14px] font-semibold inline-flex items-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                    >
                      <span>Open Calendar</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  </div>

                  <p className="pt-0.5 text-[12.5px] text-[#8C8A86] leading-[1.5]">
                    Instant web workspace · Dark &amp; light themes · .ics import &amp; export.
                  </p>
                </div>
              </motion.div>

              {/* Right Column: Workspace Preview */}
              <motion.div
                initial={{ opacity: 0.001, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.06, ease: EASE_OUT_EXPO }}
                className="lg:col-span-6 flex"
              >
                <div className="relative w-full overflow-hidden aspect-[4/3] lg:aspect-auto lg:h-[min(46dvh,380px)] rounded-[14px] border border-white/[0.1] bg-[#141312] group">
                  {imgError ? (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-8 text-center bg-[#141312]">
                      <Calendar className="w-8 h-8 text-[#8C8A86]" />
                      <div className="font-display text-[18px] font-medium text-white">
                        Calander<span className="text-[#B91C1C]">.Q</span>
                      </div>
                      <p className="text-[13px] text-[#8C8A86] max-w-[280px]">
                        Universal browser calendar with world calendars, Panchang, and Focus Timer.
                      </p>
                    </div>
                  ) : (
                    <img
                      src="/screenshots/workspace-month-dark.png"
                      alt="Calander.Q month workspace preview"
                      onError={() => setImgError(true)}
                      className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                    />
                  )}
                </div>
              </motion.div>
            </div>
          </div>
        </main>

        {/* ==================== COMPACT FOOTER ==================== */}
        <footer className="bg-[#0F0F0F] border-t border-white/[0.1] text-[#858585] shrink-0">
          <div className="max-w-[1120px] mx-auto px-5 sm:px-8 py-4 sm:py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-[#858585]">
              <span>© 2026</span>
              <span className="text-white font-medium">
                Calander<span className="text-[#B91C1C]">.Q</span>
              </span>
              <span>· Universal Calendar Platform</span>
              <span>· By Pandya Shweta</span>
            </div>

            <button
              type="button"
              onClick={onOpenCalendar}
              className="text-[13px] font-medium text-[#D6D3D1] hover:text-white transition-colors cursor-pointer"
            >
              Open Calendar →
            </button>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
};
