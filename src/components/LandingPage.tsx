import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  ArrowRight,
  Download,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import { UserAccount } from '../types/calendar';
import { WORLD_CALENDAR_GROUPS, WORLD_CALENDAR_SYSTEMS } from '../data/worldCalendars';
import { TOOLS_CATALOG, TOOL_CATEGORIES } from '../services/tools/toolsRegistry';
import { ToolCard } from './tools/ToolCard';
import { HolidayRegionCode, detectDeviceInfo } from '../utils/deviceUtils';
import { LegalDocId } from './LegalModal';
import { LandingFooter } from './LandingFooter';

interface LandingPageProps {
  today: Date;
  holidayRegion: HolidayRegionCode;
  currentUser: UserAccount | null;
  onOpenCalendar: () => void;
  onOpenAuth: (tab?: 'signin' | 'signup') => void;
  onOpenDownloadHub: () => void;
  onOpenAbout: () => void;
  onOpenLegal: (doc: LegalDocId) => void;
  onOpenTools: (route?: string) => void;
  showToast?: (msg: string) => void;
}

const LANDSCAPE_BACKDROP = '/src/assets/images/landing_backdrop_alpine_1795942822452.jpg';
const FEATURE_WORLD_IMAGE = '/src/assets/images/feature_world_calendars_1795942823462.jpg';
const FEATURE_WEATHER_IMAGE = '/src/assets/images/feature_weather_clocks_1795942823457.jpg';
const FEATURE_DEVICES_IMAGE = '/src/assets/images/calander_q_devices_showcase_1795951759652.jpg';
const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const HERO_WORDS = ['Plan', 'with', 'exact', 'precision.'];

export const LandingPage: React.FC<LandingPageProps> = ({
  currentUser,
  onOpenCalendar,
  onOpenDownloadHub,
  onOpenAbout,
  onOpenLegal,
  onOpenTools,
}) => {
  const featuredTools = useMemo(
    () => TOOLS_CATALOG.filter((t) => t.featuredOnHomepage).slice(0, 8),
    []
  );
  const device = useMemo(() => detectDeviceInfo(), []);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const onScroll = () => setScrolled(el.scrollTop > 32);
    onScroll();
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  const heroSubtitleWords = useMemo(
    () =>
      `The universal calendar that gets every date right. No clutter. No pre-selected noise. Just ${WORLD_CALENDAR_SYSTEMS.length} world calendars, severe weather alerts, and synchronized time.`.split(
        ' '
      ),
    []
  );

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={scrollContainerRef}
        style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif" }}
        className="h-screen overflow-y-auto dark-scroll bg-[#0A0908] text-white selection:bg-white selection:text-[#0A0908]"
      >
        {/* ==================== 1. STICKY TOP NAVIGATION ==================== */}
        <header
          className={`sticky top-0 z-40 h-[64px] bg-[#0A0908]/85 backdrop-blur-md transition-colors ${
            scrolled ? 'border-b border-white/[0.08]' : 'border-b border-transparent'
          }`}
        >
          <div className="max-w-[1080px] mx-auto h-full px-5 sm:px-6 flex items-center justify-between gap-6">
            {/* Left Brand */}
            <a
              href="#hero"
              className="inline-flex items-center gap-2.5 text-[15px] font-medium tracking-[-0.02em] text-white whitespace-nowrap shrink-0"
            >
              <img
                src="/android-chrome-192x192.png"
                alt=""
                className="w-5 h-5 object-contain shrink-0"
              />
              <span>
                Calander<span className="text-[#B91C1C]">.Q</span>
              </span>
            </a>

            {/* Center Nav Links */}
            <nav className="hidden md:flex items-center gap-7 text-[14px] font-normal text-[#858585]">
              <a href="#core-features" className="hover:text-white transition-colors whitespace-nowrap">
                Features
              </a>
              <a
                href="/tools"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenTools('/tools');
                }}
                className="hover:text-white transition-colors whitespace-nowrap"
              >
                Tools
              </a>
              <a
                href="/?page=download"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenDownloadHub();
                }}
                className="hover:text-white transition-colors whitespace-nowrap"
              >
                Download
              </a>
            </nav>

            {/* Right Action */}
            <div className="flex items-center gap-3 shrink-0">
              <motion.button
                type="button"
                onClick={onOpenCalendar}
                animate={{
                  backgroundColor: scrolled ? '#FFFFFF' : 'rgba(255, 255, 255, 0)',
                  color: scrolled ? '#0A0908' : '#FFFFFF',
                }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                className="hidden md:inline-flex items-center justify-center h-[32px] px-3.5 rounded-[8px] text-[13.5px] font-medium cursor-pointer whitespace-nowrap"
              >
                {currentUser ? 'Open Calendar' : 'Get Started'}
              </motion.button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Toggle navigation menu"
                className="md:hidden p-2 rounded-[8px] text-white hover:bg-white/[0.08] cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Nav Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                className="md:hidden bg-[#0F0F0F] border-b border-white/[0.12] px-5 py-4 space-y-3 text-[14px]"
              >
                <a
                  href="#core-features"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-[#858585] hover:text-white"
                >
                  Features
                </a>
                <a
                  href="/tools"
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileMenuOpen(false);
                    onOpenTools('/tools');
                  }}
                  className="block text-[#858585] hover:text-white"
                >
                  Tools &amp; Utilities
                </a>
                <a
                  href="/?page=download"
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileMenuOpen(false);
                    onOpenDownloadHub();
                  }}
                  className="block text-[#858585] hover:text-white"
                >
                  Download App
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenCalendar();
                  }}
                  className="w-full h-[38px] rounded-[8px] bg-white text-[#0A0908] font-medium cursor-pointer"
                >
                  Get Started
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* ==================== 2. HERO ==================== */}
        <section id="hero" className="max-w-[1080px] mx-auto px-5 sm:px-6 pt-14 sm:pt-20 pb-14">
          <div className="max-w-[800px] mx-auto text-center">
            <h1 className="text-[38px] sm:text-[56px] font-medium tracking-[-0.03em] leading-[1.06] text-white">
              {HERO_WORDS.map((word, idx) => (
                <React.Fragment key={word}>
                  <motion.span
                    initial={{ opacity: 0.001, y: 14, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{
                      duration: 0.55,
                      delay: idx * 0.07,
                      ease: EASE_OUT_EXPO,
                    }}
                    className="inline-block"
                  >
                    {word}
                  </motion.span>
                  {idx < HERO_WORDS.length - 1 ? ' ' : null}
                </React.Fragment>
              ))}
            </h1>

            <p className="mt-4 text-[15px] sm:text-[16px] text-[#858585] max-w-[540px] mx-auto leading-[1.5]">
              {heroSubtitleWords.map((word, idx) => (
                <React.Fragment key={`${word}-${idx}`}>
                  <motion.span
                    initial={{ opacity: 0.001, y: 8, filter: 'blur(8px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{
                      duration: 0.45,
                      delay: 0.22 + idx * 0.018,
                      ease: EASE_OUT_EXPO,
                    }}
                    className="inline-block"
                  >
                    {word}
                  </motion.span>
                  {idx < heroSubtitleWords.length - 1 ? ' ' : null}
                </React.Fragment>
              ))}
            </p>

            {/* Staggered CTA row */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-6">
              <motion.button
                type="button"
                onClick={onOpenDownloadHub}
                initial={{ opacity: 0.001, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.55, delay: 0.42, ease: EASE_OUT_EXPO }}
                className="h-[40px] px-5 rounded-[8px] bg-white hover:bg-[#E4E4E7] text-[#0A0908] text-[14px] font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                {device.appDownloadLabel}
              </motion.button>
              <motion.a
                href="#core-features"
                initial={{ opacity: 0.001, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.5, ease: EASE_OUT_EXPO }}
                className="text-[14px] font-medium text-white hover:text-[#858585] transition-colors whitespace-nowrap"
              >
                Discover product
              </motion.a>
            </div>
          </div>

          {/* High-Resolution Alpine Backdrop Framing Live Dark Software Window */}
          <motion.div
            initial={{ opacity: 0.001, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.55, ease: EASE_OUT_EXPO }}
            className="mt-12 rounded-[12px] overflow-hidden relative p-4 sm:p-10 md:p-14 bg-[#171615] border border-white/[0.1]"
          >
            <img
              src={LANDSCAPE_BACKDROP}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="relative z-10 max-w-[880px] mx-auto rounded-[8px] overflow-hidden bg-[#0F0F0F] border border-white/[0.16] shadow-[0_32px_90px_rgba(0,0,0,0.88)]">
              <div className="h-[30px] bg-[#141414] border-b border-white/[0.08] flex items-center justify-center text-[11.5px] font-medium text-white/90 tracking-tight">
                Calander<span className="text-[#B91C1C]">.Q</span>
              </div>
              <img
                src="/screenshots/workspace-month-dark.png"
                alt="Calander.Q dark mode full-month calendar workspace"
                referrerPolicy="no-referrer"
                className="w-full h-auto block"
              />
            </div>
          </motion.div>
        </section>

        {/* ==================== 3. CORE CAPABILITIES ==================== */}
        <section id="core-features" className="max-w-[1080px] mx-auto px-5 sm:px-6 py-20">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
          >
            <div className="text-[12px] font-medium uppercase tracking-[0.14em] text-[#858585]">
              Core Capabilities
            </div>
            <h2 className="mt-3 text-[32px] sm:text-[40px] font-medium tracking-[-0.025em] leading-[1.15]">
              <span className="text-white block">Plan with precision.</span>
              <span className="text-[#858585] block">Stay aligned everywhere.</span>
            </h2>
          </motion.div>

          <div className="mt-12 space-y-6">
            {/* Card 1: 163 Worldwide Calendar Systems */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
              className="rounded-[12px] bg-[#0F0F0F] border border-white/[0.14] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center"
            >
              <div className="lg:col-span-6 p-4 sm:p-6">
                <div className="relative rounded-[8px] overflow-hidden aspect-[4/3] bg-[#171615] group border border-white/[0.08]">
                  <img
                    src={FEATURE_WORLD_IMAGE}
                    alt="High-resolution brass perpetual calendar instrument representing 163 world calendar systems"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
              </div>
              <div className="lg:col-span-6 p-6 sm:p-10 space-y-4">
                <div className="text-[11.5px] font-medium uppercase tracking-[0.12em] text-[#858585] tabular-nums">
                  {WORLD_CALENDAR_GROUPS.length} Regional &amp; Historical Categories
                </div>
                <h3 className="text-[21px] font-medium tracking-[-0.015em] text-white">
                  {WORLD_CALENDAR_SYSTEMS.length} worldwide calendar systems in one grid
                </h3>
                <p className="text-[15px] text-[#858585] leading-[1.5]">
                  Opens completely clean with zero calendars pre-selected. Expand Indian Panchang &amp;
                  Vikram Samvat, Islamic Hijri, Hebrew, East Asian, African, European, Mesopotamian,
                  Mesoamerican, Pacific, and liturgical calendars only when you want them.
                </p>
                <div className="pt-1">
                  <motion.button
                    type="button"
                    onClick={onOpenCalendar}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="h-[38px] px-4 rounded-[8px] bg-white hover:bg-[#E4E4E7] text-[#0A0908] text-[13.5px] font-medium transition-colors cursor-pointer"
                  >
                    Open calendar
                  </motion.button>
                </div>
              </div>
            </motion.div>

            {/* Card 2: Live Weather, Severe Alerts & World Clocks */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: 0.05, ease: EASE_OUT_EXPO }}
              className="rounded-[12px] bg-[#0F0F0F] border border-white/[0.14] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center"
            >
              <div className="lg:col-span-6 p-6 sm:p-10 space-y-4 order-2 lg:order-1">
                <div className="text-[11.5px] font-medium uppercase tracking-[0.12em] text-[#858585]">
                  Real-Time Weather &amp; Warnings
                </div>
                <h3 className="text-[21px] font-medium tracking-[-0.015em] text-white">
                  Live weather, severe alerts &amp; world clocks
                </h3>
                <p className="text-[15px] text-[#858585] leading-[1.5]">
                  Surface active severe weather advisories and official warnings directly inside the
                  weather widget alongside 5-day planning forecasts, synchronized multi-city clocks,
                  and automatic meeting overlap windows.
                </p>
                <div className="pt-1">
                  <motion.button
                    type="button"
                    onClick={onOpenCalendar}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="h-[38px] px-4 rounded-[8px] bg-white hover:bg-[#E4E4E7] text-[#0A0908] text-[13.5px] font-medium transition-colors cursor-pointer"
                  >
                    See it in action
                  </motion.button>
                </div>
              </div>
              <div className="lg:col-span-6 p-4 sm:p-6 order-1 lg:order-2">
                <div className="relative rounded-[8px] overflow-hidden aspect-[4/3] bg-[#171615] group border border-white/[0.08]">
                  <img
                    src={FEATURE_WEATHER_IMAGE}
                    alt="High-resolution dark weather widget with severe weather warning banner and world clocks"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
              </div>
            </motion.div>

            {/* Card 3: Universal Date Converter & Focused Workspace */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: 0.08, ease: EASE_OUT_EXPO }}
              className="rounded-[12px] bg-[#0F0F0F] border border-white/[0.14] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center"
            >
              <div className="lg:col-span-6 p-4 sm:p-6">
                <div className="relative rounded-[8px] overflow-hidden aspect-[4/3] bg-[#171615] p-4 flex items-center justify-center group border border-white/[0.08]">
                  <img
                    src={LANDSCAPE_BACKDROP}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="relative z-10 w-full h-full rounded-[6px] overflow-hidden border border-white/[0.16] bg-[#0F0F0F] shadow-2xl">
                    <img
                      src="/screenshots/workspace-world-dark.png"
                      alt="Calander.Q world calendars and side panel workspace"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-left-top"
                    />
                  </div>
                </div>
              </div>
              <div className="lg:col-span-6 p-6 sm:p-10 space-y-4">
                <div className="text-[11.5px] font-medium uppercase tracking-[0.12em] text-[#858585]">
                  All-In-One Side Panel
                </div>
                <h3 className="text-[21px] font-medium tracking-[-0.015em] text-white">
                  Universal date converter, agenda &amp; sync
                </h3>
                <p className="text-[15px] text-[#858585] leading-[1.5]">
                  Convert dates instantly across all {WORLD_CALENDAR_SYSTEMS.length} systems, manage
                  tasks and focus sessions, share open availability slots, and optionally sync with
                  Google Calendar or standard `.ics` files.
                </p>
                <div className="pt-1">
                  <motion.button
                    type="button"
                    onClick={onOpenCalendar}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="h-[38px] px-4 rounded-[8px] bg-white hover:bg-[#E4E4E7] text-[#0A0908] text-[13.5px] font-medium transition-colors cursor-pointer"
                  >
                    Explore workspace
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ==================== 3.5 PUBLIC CALENDAR TOOLS & UTILITIES ==================== */}
        <section id="calendar-tools" className="max-w-[1080px] mx-auto px-5 sm:px-6 py-20 border-t border-white/[0.08]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Editorial Intro & Navigation Column */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
              className="lg:col-span-4 lg:sticky lg:top-[88px] space-y-5"
            >
              <div className="text-[12px] font-medium uppercase tracking-[0.14em] text-[#858585]">
                Calendar Tools &amp; Utilities
              </div>
              <h2 className="text-[30px] sm:text-[36px] font-medium tracking-[-0.025em] leading-[1.14]">
                <span className="text-white block">Free public tools.</span>
                <span className="text-[#858585] block">Built for exact dates.</span>
              </h2>
              <p className="text-[14.5px] text-[#858585] leading-[1.55]">
                Calculate date spans, convert across {WORLD_CALENDAR_SYSTEMS.length} world calendars,
                plan cross-timezone meetings, track moon phases, and find holidays - each on its own
                fast, dedicated page.
              </p>

              <ul className="space-y-2 pt-1 text-[13px] text-[#9A9A9A]">
                {TOOL_CATEGORIES.filter((cat) =>
                  TOOLS_CATALOG.some((t) => t.category === cat.id)
                ).map((cat) => (
                  <li key={cat.id} className="flex items-center justify-between py-1 border-b border-white/[0.06]">
                    <span>{cat.label}</span>
                    <span className="text-[12px] text-[#6E6E6E] tabular-nums">
                      {TOOLS_CATALOG.filter((t) => t.category === cat.id).length}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="pt-2">
                <a
                  href="/tools"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenTools('/tools');
                  }}
                  className="inline-flex items-center gap-2 h-[40px] px-4 rounded-[8px] bg-white hover:bg-[#E4E4E7] text-[#0A0908] text-[13.5px] font-medium transition-colors"
                >
                  <span>View all {TOOLS_CATALOG.length} tools</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </motion.div>

            {/* Organized Right-Side Editorial Tools List */}
            <motion.div
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, delay: 0.06, ease: EASE_OUT_EXPO }}
              className="lg:col-span-8 divide-y divide-white/[0.08] border-y border-white/[0.08]"
            >
              {featuredTools.map((tool) => (
                <ToolCard
                  key={tool.slug}
                  tool={tool}
                  onSelect={(route) => onOpenTools(route)}
                  variant="dark-landing"
                />
              ))}
            </motion.div>
          </div>
        </section>

        {/* ==================== 4. CROSS-PLATFORM ACCESS ==================== */}
        <section id="ways" className="max-w-[1080px] mx-auto px-5 sm:px-6 py-20">
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
          >
            <div className="text-[12px] font-medium uppercase tracking-[0.14em] text-[#858585]">
              Cross-Platform Access
            </div>
            <h2 className="mt-3 text-[32px] sm:text-[40px] font-medium tracking-[-0.025em] leading-[1.15]">
              <span className="text-white block">Start planning your way.</span>
              <span className="text-[#858585] block">Choose what works best.</span>
            </h2>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 1. Standalone App */}
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.08, ease: EASE_OUT_EXPO }}
              className="space-y-4"
            >
              <div className="relative rounded-[10px] overflow-hidden aspect-[4/3] bg-[#171615] group border border-white/[0.12]">
                <img
                  src={FEATURE_DEVICES_IMAGE}
                  alt="Calander.Q standalone desktop laptop and mobile smartphone app"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-[20px] font-medium text-white">Desktop &amp; phone app</h3>
                <p className="text-[14px] text-[#858585] leading-[1.5]">
                  Standalone macOS, Windows, Linux, iOS, and Android app with full offline &amp; local
                  mode.
                </p>
              </div>
              <motion.button
                type="button"
                onClick={onOpenDownloadHub}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="h-[38px] px-4 rounded-[8px] bg-white hover:bg-[#E4E4E7] text-[#0A0908] text-[13.5px] font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <span>{device.appDownloadLabel}</span>
                <Download className="w-3.5 h-3.5" />
              </motion.button>
            </motion.div>

            {/* 2. Browser */}
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.16, ease: EASE_OUT_EXPO }}
              className="space-y-4"
            >
              <div className="relative rounded-[10px] overflow-hidden aspect-[4/3] bg-[#171615] p-3 flex items-center justify-center group border border-white/[0.12]">
                <img
                  src={LANDSCAPE_BACKDROP}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div className="relative z-10 w-full h-full rounded-[6px] overflow-hidden border border-white/[0.16] bg-[#0F0F0F] shadow-xl">
                  <img
                    src="/screenshots/workspace-month-dark.png"
                    alt="Calander.Q running instantly in browser"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-[20px] font-medium text-white">Browser</h3>
                <p className="text-[14px] text-[#858585] leading-[1.5]">
                  Try Calander<span className="text-[#B91C1C]">.Q</span> instantly in your browser.
                  No installation required.
                </p>
              </div>
              <motion.button
                type="button"
                onClick={onOpenCalendar}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="h-[38px] px-4 rounded-[8px] bg-white hover:bg-[#E4E4E7] text-[#0A0908] text-[13.5px] font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <span>Open in browser</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </motion.button>
            </motion.div>
          </div>
        </section>

        {/* ==================== 5. FOOTER ==================== */}
        <LandingFooter
          onOpenCalendar={onOpenCalendar}
          onOpenLegal={onOpenLegal}
          onOpenAbout={onOpenAbout}
          onOpenDownloadHub={onOpenDownloadHub}
          onOpenTools={onOpenTools}
        />
      </div>
    </MotionConfig>
  );
};
