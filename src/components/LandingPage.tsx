import React, { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Globe,
  Timer,
} from 'lucide-react';
import { WORLD_CALENDAR_SYSTEMS } from '../data/worldCalendars';

interface LandingPageProps {
  onOpenCalendar: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const FEATURE_NOTES = [
  {
    id: 'world-calendars',
    icon: Globe,
    title: `${WORLD_CALENDAR_SYSTEMS.length} curated world calendars & Panchang`,
    description:
      'Indian festivals, Gujarati Tithis, Hindu Panchang, Islamic Hijri, Chinese, Japanese, Korean, Vietnamese, and Thai calendars in one view.',
  },
  {
    id: 'agenda-timer',
    icon: Timer,
    title: 'Agenda, Tasks & Focus Timer built in',
    description:
      'Plan your week, check off daily tasks, share open availability slots, and track focus sessions without switching tabs.',
  },
  {
    id: 'zero-account',
    icon: Calendar,
    title: 'Zero-account, instant browser workspace',
    description:
      'No sign-up wall—your events, layers, and preferences save directly in your browser and work smoothly offline.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenCalendar }) => {
  const [activeSlide, setActiveSlide] = useState<'overview' | 'about'>('overview');
  const [imgError, setImgError] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <div className="h-dvh overflow-hidden flex flex-col justify-between website-dark bg-[#0A0908] text-[#F5F5F4] selection:bg-white selection:text-[#0A0908]">
        {/* ==================== TOP NAVIGATION ==================== */}
        <header className="shrink-0 z-40 h-[58px] bg-[#0A0908]/92 backdrop-blur-md border-b border-white/[0.06]">
          <div className="max-w-[1120px] mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-4 sm:gap-8">
            <button
              type="button"
              onClick={() => setActiveSlide('overview')}
              className="inline-flex items-center gap-2.5 text-[15px] font-semibold tracking-[-0.02em] text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded"
            >
              <img
                src="/android-chrome-192x192.png"
                alt=""
                className="w-5 h-5 object-contain shrink-0"
              />
              <span className="font-display">
                Calander<span className="text-[#B91C1C]">.Q</span>
              </span>
            </button>

            <nav aria-label="Landing sections" className="flex items-center gap-1 sm:gap-2">
              <button
                type="button"
                onClick={() => setActiveSlide('overview')}
                className={`h-[32px] px-3 sm:px-3.5 rounded-[7px] text-[13.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  activeSlide === 'overview'
                    ? 'bg-white/[0.12] text-white'
                    : 'text-[#A19F9A] hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => setActiveSlide('about')}
                className={`h-[32px] px-3 sm:px-3.5 rounded-[7px] text-[13.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  activeSlide === 'about'
                    ? 'bg-white/[0.12] text-white'
                    : 'text-[#A19F9A] hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                About
              </button>
            </nav>

            <motion.button
              type="button"
              onClick={onOpenCalendar}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
              className="inline-flex items-center justify-center h-[36px] px-3.5 sm:px-4 rounded-[8px] bg-white/[0.08] hover:bg-white text-white hover:text-[#0A0908] text-[13.5px] font-medium cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            >
              Open Calendar
            </motion.button>
          </div>
        </header>

        {/* ==================== HORIZONTAL SLIDER: OVERVIEW & ABOUT ==================== */}
        <main className="relative flex-1 min-h-0 flex items-center overflow-hidden">
          <div className="w-full max-w-[1120px] mx-auto px-5 sm:px-8 py-4 sm:py-6 relative">
            <AnimatePresence mode="wait" initial={false}>
              {activeSlide === 'overview' ? (
                <motion.section
                  key="slide-overview"
                  initial={{ opacity: 0, x: -36 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -36 }}
                  transition={{ duration: 0.32, ease: EASE_OUT_EXPO }}
                  className="relative"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
                    {/* Left Column: Copy & Open Calendar CTA */}
                    <div className="lg:col-span-6 flex flex-col justify-center">
                      <h1 className="font-display text-[36px] sm:text-[50px] font-semibold tracking-[-0.03em] leading-[1.06] text-white [text-wrap:balance]">
                        Your universal calendar, right in the browser.
                      </h1>

                      <p className="mt-4 text-[15.5px] sm:text-[16px] text-[#A19F9A] leading-[1.55] max-w-[440px]">
                        {WORLD_CALENDAR_SYSTEMS.length} curated world calendars, regional
                        holidays, Gujarati Panchang, Agenda &amp; Focus Timer—with zero account
                        required.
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

                          <button
                            type="button"
                            onClick={() => setActiveSlide('about')}
                            className="h-[46px] px-5 rounded-[8px] bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] text-white text-[14px] font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <span>Learn More</span>
                          </button>
                        </div>

                        <p className="pt-0.5 text-[12.5px] text-[#8C8A86] leading-[1.5]">
                          Instant web workspace · Dark &amp; light themes · .ics import &amp; export.
                        </p>
                      </div>
                    </div>

                    {/* Right Column: Workspace Preview + Right Slide Arrow */}
                    <div className="lg:col-span-6 flex relative">
                      <div className="relative w-full overflow-hidden aspect-[4/3] lg:aspect-auto lg:h-[min(44dvh,360px)] rounded-[14px] border border-white/[0.1] bg-[#141312] group">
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

                        <button
                          type="button"
                          onClick={() => setActiveSlide('about')}
                          aria-label="Slide to About"
                          title="About Calander.Q"
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#0A0908]/75 hover:bg-[#0A0908]/95 border border-white/20 text-white flex items-center justify-center backdrop-blur-md shadow-lg transition-all hover:scale-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.section>
              ) : (
                <motion.section
                  key="slide-about"
                  initial={{ opacity: 0, x: 36 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 36 }}
                  transition={{ duration: 0.32, ease: EASE_OUT_EXPO }}
                  className="py-2 sm:py-4 flex flex-col justify-center"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setActiveSlide('overview')}
                      aria-label="Back to Overview"
                      className="inline-flex items-center gap-1.5 h-[34px] px-3 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-[#E5E5E5] hover:text-white text-[13px] font-medium transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Back to Overview</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
                    <div className="lg:col-span-5">
                      <h2 className="font-display text-[26px] sm:text-[32px] font-semibold tracking-[-0.025em] leading-[1.15] text-white [text-wrap:balance]">
                        Built for quiet focus in your browser.
                      </h2>
                      <p className="mt-4 text-[15px] text-[#9A9893] leading-[1.6] max-w-[360px]">
                        Every calendar system, festival, and daily task lives in one fast,
                        clutter-free workspace with no sign-up walls.
                      </p>
                      <p className="mt-6 text-[13px] text-[#787672]">
                        Calander.Q 1.0 · Web Workspace
                      </p>
                    </div>

                    <div className="lg:col-span-7 divide-y divide-white/[0.08] border-t border-white/[0.08] lg:border-t-0">
                      {FEATURE_NOTES.map((item, idx) => {
                        const Icon = item.icon;
                        return (
                          <div
                            key={item.id}
                            className={`flex items-start gap-4 ${
                              idx === 0 ? 'pt-3 lg:pt-0 pb-4' : 'py-4'
                            } ${idx === FEATURE_NOTES.length - 1 ? 'pb-0' : ''}`}
                          >
                            <Icon className="w-[18px] h-[18px] text-[#9A9893] shrink-0 mt-1" />
                            <div className="space-y-1.5">
                              <h3 className="font-display text-[17px] font-medium tracking-[-0.015em] text-white">
                                {item.title}
                              </h3>
                              <p className="text-[14.5px] text-[#9A9893] leading-[1.6] max-w-[500px]">
                                {item.description}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.section>
              )}
            </AnimatePresence>

            {/* Slide Indicator Dots */}
            <div className="mt-5 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setActiveSlide('overview')}
                aria-label="Show Overview slide"
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  activeSlide === 'overview' ? 'w-6 bg-white' : 'w-2 bg-white/25 hover:bg-white/45'
                }`}
              />
              <button
                type="button"
                onClick={() => setActiveSlide('about')}
                aria-label="Show About slide"
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  activeSlide === 'about' ? 'w-6 bg-white' : 'w-2 bg-white/25 hover:bg-white/45'
                }`}
              />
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
