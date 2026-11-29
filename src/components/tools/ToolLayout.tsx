import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Download,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import {
  TOOLS_BY_SLUG,
  ToolDefinition,
  recordRecentTool,
} from '../../services/tools/toolsRegistry';
import { ToolCard } from './ToolCard';
import { useToolSeo } from './useToolSeo';
import { LandingFooter } from '../LandingFooter';
import { LegalDocId } from '../LegalModal';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export interface PublicToolsNavigationProps {
  onNavigateTool: (route?: string) => void;
  onNavigateHome: () => void;
  onOpenCalendar: () => void;
  onOpenAbout: () => void;
  onOpenDownloadHub: () => void;
  onOpenLegal: (doc: LegalDocId) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

interface ToolLayoutProps extends PublicToolsNavigationProps {
  tool: ToolDefinition;
  children: React.ReactNode;
}

export const PublicToolsHeader: React.FC<{
  onNavigateHome: () => void;
  onNavigateTools: () => void;
  onOpenDownloadHub: () => void;
  onOpenCalendar: () => void;
  scrolled: boolean;
  activeNav?: 'tools' | 'home' | 'download';
}> = ({
  onNavigateHome,
  onNavigateTools,
  onOpenDownloadHub,
  onOpenCalendar,
  scrolled,
  activeNav = 'tools',
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header
      className={`sticky top-0 z-40 h-[64px] bg-[#0A0908]/85 backdrop-blur-md transition-colors ${
        scrolled ? 'border-b border-white/[0.08]' : 'border-b border-transparent'
      }`}
    >
      <div className="max-w-[1080px] mx-auto h-full px-5 sm:px-6 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            onNavigateHome();
          }}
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

        {/* Zone 2: Clean Single-Line Website Nav Links */}
        <nav className="hidden md:flex items-center gap-7 text-[14px] font-normal text-[#858585]">
          <a
            href="/"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onNavigateHome();
            }}
            className={`transition-colors whitespace-nowrap shrink-0 ${
              activeNav === 'home' ? 'text-white' : 'hover:text-white'
            }`}
          >
            Overview
          </a>
          <a
            href="/tools"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onNavigateTools();
            }}
            className={`transition-colors whitespace-nowrap shrink-0 ${
              activeNav === 'tools' ? 'text-white' : 'hover:text-white'
            }`}
          >
            Tools
          </a>
          <a
            href="/?page=download"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onOpenDownloadHub();
            }}
            className={`transition-colors whitespace-nowrap shrink-0 ${
              activeNav === 'download' ? 'text-white' : 'hover:text-white'
            }`}
          >
            Download
          </a>
        </nav>

        {/* Zone 3: Single Primary Action */}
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
            className="hidden md:inline-flex items-center justify-center h-[32px] px-3.5 rounded-[8px] text-[13.5px] font-medium cursor-pointer whitespace-nowrap shrink-0"
          >
            Open Calendar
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

      {/* Mobile Navigation Drawer */}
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
              href="/"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                onNavigateHome();
              }}
              className="block text-[#858585] hover:text-white"
            >
              Overview
            </a>
            <a
              href="/tools"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                onNavigateTools();
              }}
              className="block text-white font-medium"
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
              Open Calendar
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export const AppDownloadBridgeStrip: React.FC<{
  onOpenDownloadHub: () => void;
  onOpenCalendar: () => void;
}> = ({ onOpenDownloadHub, onOpenCalendar }) => {
  return (
    <section className="mt-16 pt-12 border-t border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-6">
      <div className="max-w-[560px] space-y-1.5">
        <div className="text-[11.5px] font-medium uppercase tracking-[0.14em] text-[#858585]">
          Calander.Q Calendar App
        </div>
        <h2 className="text-[22px] sm:text-[26px] font-medium tracking-[-0.025em] text-white leading-[1.2]">
          Want the full universal calendar workspace?
        </h2>
        <p className="text-[14px] text-[#858585] leading-[1.55]">
          Download the standalone desktop or mobile app for offline local mode, or open Calander
          <span className="text-[#B91C1C]">.Q</span> directly in your browser.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onOpenDownloadHub}
          className="h-[40px] px-4 rounded-[8px] bg-white hover:bg-[#E4E4E7] text-[#0A0908] text-[13.5px] font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Download App</span>
        </button>
        <button
          type="button"
          onClick={onOpenCalendar}
          className="h-[40px] px-4 rounded-[8px] bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-white text-[13.5px] font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>Open in browser</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>
    </section>
  );
};

export const ToolLayout: React.FC<ToolLayoutProps> = ({
  tool,
  children,
  onNavigateTool,
  onNavigateHome,
  onOpenCalendar,
  onOpenAbout,
  onOpenDownloadHub,
  onOpenLegal,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  useToolSeo({
    title: tool.seoTitle,
    description: tool.seoDescription,
    path: tool.route,
    faqs: tool.faqs,
  });

  useEffect(() => {
    recordRecentTool(tool.slug);
    setOpenFaqIdx(0);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [tool.slug]);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const onScroll = () => setScrolled(el.scrollTop > 32);
    onScroll();
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  const relatedTools = tool.relatedSlugs
    .map((slug) => TOOLS_BY_SLUG[slug])
    .filter(Boolean);

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={scrollContainerRef}
        className="h-screen overflow-y-auto dark-scroll website-dark bg-[#0A0908] text-white selection:bg-white selection:text-[#0A0908]"
      >
        <PublicToolsHeader
          onNavigateHome={onNavigateHome}
          onNavigateTools={() => onNavigateTool('/tools')}
          onOpenDownloadHub={onOpenDownloadHub}
          onOpenCalendar={onOpenCalendar}
          scrolled={scrolled}
          activeNav="tools"
        />

        <main className="max-w-[1080px] mx-auto px-5 sm:px-6 pt-10 sm:pt-14 pb-20">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-[#858585] mb-6"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome();
              }}
              className="hover:text-white transition-colors"
            >
              Home
            </a>
            <ChevronRight className="w-3.5 h-3.5 opacity-50" />
            <a
              href="/tools"
              onClick={(e) => {
                e.preventDefault();
                onNavigateTool('/tools');
              }}
              className="hover:text-white transition-colors"
            >
              Tools &amp; Utilities
            </a>
            <ChevronRight className="w-3.5 h-3.5 opacity-50" />
            <span className="text-white/90 font-medium">{tool.name}</span>
          </nav>

          {/* Editorial Page Header */}
          <motion.header
            key={tool.slug}
            initial={{ opacity: 0.001, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="max-w-[760px] mb-10"
          >
            <div className="text-[12px] font-medium uppercase tracking-[0.14em] text-[#858585]">
              {tool.categoryLabel} · Free Web Utility
            </div>
            <h1 className="mt-3 text-[32px] sm:text-[44px] font-medium tracking-[-0.03em] leading-[1.08] text-white">
              {tool.name}
            </h1>
            <p className="mt-3.5 text-[15px] sm:text-[16px] leading-[1.55] text-[#858585] max-w-[660px]">
              {tool.longDescription}
            </p>
          </motion.header>

          {/* Main Functional Tool Workspace (Single Elevation Surface) */}
          <section
            aria-label={`${tool.name} calculator`}
            className="rounded-[12px] bg-[#0F0F0F] border border-white/[0.12] p-5 sm:p-8"
          >
            {children}
          </section>

          {/* Open Editorial Info Section: How It Works & Notes */}
          <section className="mt-14 pt-12 border-t border-white/[0.08] grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
            <div className="lg:col-span-7 space-y-5">
              <h2 className="text-[20px] font-medium tracking-[-0.02em] text-white">
                How it works
              </h2>
              <ol className="space-y-3.5 list-none">
                {tool.howItWorks.map((step, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3.5 text-[14px] leading-[1.6] text-[#A3A3A3]"
                  >
                    <span className="font-mono text-[12px] text-white/40 pt-0.5 tabular-nums select-none shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-[20px] font-medium tracking-[-0.02em] text-white">
                Notes &amp; conventions
              </h2>
              <p className="text-[14px] leading-[1.65] text-[#858585]">
                {tool.additionalInfo}
              </p>
              <div className="pt-2">
                <a
                  href="/tools"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateTool('/tools');
                  }}
                  className="inline-flex items-center gap-2 text-[13.5px] font-medium text-white hover:text-[#A3A3A3] transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>All 15 calendar tools</span>
                </a>
              </div>
            </div>
          </section>

          {/* Frequently Asked Questions (Open Hairline Accordion) */}
          {tool.faqs.length > 0 && (
            <section className="mt-14 pt-12 border-t border-white/[0.08]">
              <h2 className="text-[20px] font-medium tracking-[-0.02em] text-white mb-5">
                Frequently asked questions
              </h2>
              <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {tool.faqs.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={faq.question}>
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer group"
                      >
                        <span className="text-[14.5px] font-medium text-white/90 group-hover:text-white transition-colors">
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 text-[#858585] transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-white' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="pb-5 pr-8 text-[14px] leading-[1.65] text-[#858585] max-w-[760px]">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Related Tools */}
          {relatedTools.length > 0 && (
            <section className="mt-14 pt-12 border-t border-white/[0.08]">
              <div className="flex items-end justify-between gap-4 mb-5">
                <h2 className="text-[20px] font-medium tracking-[-0.02em] text-white">
                  Related tools
                </h2>
                <a
                  href="/tools"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateTool('/tools');
                  }}
                  className="text-[13px] text-[#858585] hover:text-white transition-colors whitespace-nowrap"
                >
                  View all
                </a>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 border-t border-white/[0.08]">
                {relatedTools.map((rel) => (
                  <ToolCard
                    key={rel.slug}
                    tool={rel}
                    onSelect={onNavigateTool}
                    variant="compact"
                  />
                ))}
              </div>
            </section>
          )}

          {/* App vs Website Bridge */}
          <AppDownloadBridgeStrip
            onOpenDownloadHub={onOpenDownloadHub}
            onOpenCalendar={onOpenCalendar}
          />
        </main>

        <LandingFooter
          onOpenCalendar={onOpenCalendar}
          onOpenLegal={onOpenLegal}
          onOpenAbout={onOpenAbout}
          onOpenDownloadHub={onOpenDownloadHub}
          onOpenTools={onNavigateTool}
        />
      </div>
    </MotionConfig>
  );
};
