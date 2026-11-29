import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { ChevronRight, Search, X } from 'lucide-react';
import {
  TOOLS_CATALOG,
  TOOL_CATEGORIES,
  ToolCategoryId,
  ToolDefinition,
  getRecentTools,
} from '../../services/tools/toolsRegistry';
import { ToolCard } from '../../components/tools/ToolCard';
import {
  AppDownloadBridgeStrip,
  PublicToolsHeader,
  PublicToolsNavigationProps,
} from '../../components/tools/ToolLayout';
import { useToolSeo } from '../../components/tools/useToolSeo';
import { LandingFooter } from '../../components/LandingFooter';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const ToolsHome: React.FC<PublicToolsNavigationProps> = ({
  onNavigateTool,
  onNavigateHome,
  onOpenCalendar,
  onOpenAbout,
  onOpenDownloadHub,
  onOpenLegal,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ToolCategoryId | 'all'>('all');
  const [recentTools, setRecentTools] = useState<ToolDefinition[]>([]);

  useToolSeo({
    title: 'Calendar Tools & Utilities – Date, Time Zone, Astronomy & Holidays | Calander.Q',
    description:
      'Everything you need to calculate dates, convert calendars across 163 world systems, explore time zones, track moon phases and sunrise, and plan your time.',
    path: '/tools',
    isDirectory: true,
  });

  useEffect(() => {
    setRecentTools(getRecentTools());
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const onScroll = () => setScrolled(el.scrollTop > 32);
    onScroll();
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  const activeCategories = useMemo(
    () =>
      TOOL_CATEGORIES.filter((cat) =>
        TOOLS_CATALOG.some((t) => t.category === cat.id)
      ),
    []
  );

  // Strict even 6-tool featured set (3 rows x 2 columns, zero orphan items)
  const popularTools = useMemo(
    () => TOOLS_CATALOG.filter((tool) => tool.popular).slice(0, 6),
    []
  );

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TOOLS_CATALOG.filter((tool) => {
      if (selectedCategory !== 'all' && tool.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const haystack = `${tool.name} ${tool.description} ${tool.categoryLabel} ${tool.keywords.join(' ')}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [searchQuery, selectedCategory]);

  const categoriesWithTools = useMemo(() => {
    return activeCategories
      .map((cat) => ({
        ...cat,
        tools: filteredTools.filter((t) => t.category === cat.id),
      }))
      .filter((c) => c.tools.length > 0);
  }, [activeCategories, filteredTools]);

  const isFiltered = searchQuery.trim().length > 0 || selectedCategory !== 'all';

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={scrollContainerRef}
        className="h-screen overflow-y-auto dark-scroll website-dark bg-[#0A0908] text-white selection:bg-white selection:text-[#0A0908]"
      >
        {/* ==================== STICKY WEBSITE NAVIGATION ==================== */}
        <PublicToolsHeader
          onNavigateHome={onNavigateHome}
          onNavigateTools={() => onNavigateTool('/tools')}
          onOpenDownloadHub={onOpenDownloadHub}
          onOpenCalendar={onOpenCalendar}
          scrolled={scrolled}
          activeNav="tools"
        />

        {/* ==================== EDITORIAL HERO & CATEGORY SWITCHER ==================== */}
        <section className="max-w-[1080px] mx-auto px-5 sm:px-6 pt-10 sm:pt-16 pb-10">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[12.5px] text-[#858585] mb-6"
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
            <span className="text-white/90 font-medium">Tools &amp; Utilities</span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <motion.div
              initial={{ opacity: 0.001, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
              className="max-w-[660px]"
            >
              <div className="text-[12px] font-medium uppercase tracking-[0.14em] text-[#858585] tabular-nums">
                Web Utilities · {TOOLS_CATALOG.length} Free Tools
              </div>
              <h1 className="mt-3 text-[36px] sm:text-[52px] font-medium tracking-[-0.03em] leading-[1.06]">
                <span className="text-white block">Calendar Tools</span>
                <span className="text-[#858585] block">&amp; Utilities.</span>
              </h1>
              <p className="mt-4 text-[15px] sm:text-[16px] text-[#858585] max-w-[540px] leading-[1.5]">
                Everything you need to calculate dates, convert calendars, explore time zones,
                track celestial events and plan your time.
              </p>
            </motion.div>

            {/* Minimal Search Input */}
            <motion.div
              initial={{ opacity: 0.001, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: EASE_OUT_EXPO }}
              className="w-full lg:w-[320px] shrink-0"
            >
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6E6E6E] pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Find a tool..."
                  aria-label="Search calendar tools"
                  className="w-full h-[40px] pl-10 pr-9 rounded-[8px] bg-[#121110] border border-white/[0.1] text-[13.5px] text-white placeholder:text-[#666666] outline-none focus:border-white/[0.28] transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-[#858585] hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </motion.div>
          </div>

          {/* Open Underline Category Switcher */}
          <motion.div
            initial={{ opacity: 0.001, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12, ease: EASE_OUT_EXPO }}
            className="mt-10 border-b border-white/[0.08] flex flex-wrap items-center gap-x-7 gap-y-2"
          >
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`relative pb-3.5 pt-1 text-[13.5px] font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
                selectedCategory === 'all' ? 'text-white' : 'text-[#858585] hover:text-white'
              }`}
            >
              <span>All Tools</span>
              <span className="text-[11.5px] font-normal text-[#666666] tabular-nums">
                {TOOLS_CATALOG.length}
              </span>
              {selectedCategory === 'all' && (
                <motion.span
                  layoutId="tools-category-underline"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute left-0 right-0 -bottom-px h-[2px] bg-white"
                />
              )}
            </button>

            {activeCategories.map((cat) => {
              const count = TOOLS_CATALOG.filter((t) => t.category === cat.id).length;
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`relative pb-3.5 pt-1 text-[13.5px] font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
                    active ? 'text-white' : 'text-[#858585] hover:text-white'
                  }`}
                >
                  <span>{cat.shortLabel}</span>
                  <span className="text-[11.5px] font-normal text-[#666666] tabular-nums">
                    {count}
                  </span>
                  {active && (
                    <motion.span
                      layoutId="tools-category-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute left-0 right-0 -bottom-px h-[2px] bg-white"
                    />
                  )}
                </button>
              );
            })}
          </motion.div>
        </section>

        {/* ==================== EDITORIAL DIRECTORY ==================== */}
        <main className="max-w-[1080px] mx-auto px-5 sm:px-6 pt-4 pb-24 space-y-16">
          {/* Recently Used Tools — Quiet Inline List */}
          {!isFiltered && recentTools.length > 0 && (
            <section className="flex flex-wrap items-baseline gap-x-6 gap-y-2 pb-8 border-b border-white/[0.08]">
              <span className="text-[12px] font-medium uppercase tracking-[0.12em] text-[#666666]">
                Recently used
              </span>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                {recentTools.map((tool) => (
                  <a
                    key={`recent-${tool.slug}`}
                    href={tool.route}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      onNavigateTool(tool.route);
                    }}
                    className="text-[14px] text-[#B8B8B8] hover:text-white transition-colors underline-offset-4 hover:underline"
                  >
                    {tool.name}
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Popular Tools — Balanced 2-Column Editorial Grid (6 items, zero boxes) */}
          {!isFiltered && (
            <section>
              <div className="mb-4">
                <div className="text-[12px] font-medium uppercase tracking-[0.14em] text-[#858585]">
                  Featured
                </div>
                <h2 className="mt-1.5 text-[24px] sm:text-[28px] font-medium tracking-[-0.025em] text-white">
                  Popular tools
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 border-t border-white/[0.08]">
                {popularTools.map((tool) => (
                  <ToolCard
                    key={`popular-${tool.slug}`}
                    tool={tool}
                    onSelect={onNavigateTool}
                    showCategory
                  />
                ))}
              </div>
            </section>
          )}

          {/* All Tools Grouped by Category — Human 2-Column Editorial Index */}
          <section className="space-y-16">
            {categoriesWithTools.length === 0 ? (
              <div className="py-16 border-t border-white/[0.08] text-center">
                <p className="text-[16px] font-medium text-white mb-2">
                  No tools match &ldquo;{searchQuery}&rdquo;
                </p>
                <p className="text-[14px] text-[#858585] mb-6 max-w-[440px] mx-auto">
                  Try searching for date difference, Hijri, week number, working days, moon phase,
                  or holidays.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                  }}
                  className="h-[38px] px-4 rounded-[8px] bg-white hover:bg-[#E4E4E7] text-[#0A0908] text-[13.5px] font-medium cursor-pointer transition-colors"
                >
                  Show all tools
                </button>
              </div>
            ) : (
              categoriesWithTools.map((cat, idx) => (
                <div
                  key={cat.id}
                  className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start ${
                    idx > 0 || !isFiltered ? 'pt-14 border-t border-white/[0.08]' : ''
                  }`}
                >
                  <div className="lg:col-span-4 lg:sticky lg:top-[88px]">
                    <div className="text-[12px] font-mono text-white/35 tabular-nums mb-1.5">
                      {String(idx + 1).padStart(2, '0')}
                    </div>
                    <h2 className="text-[22px] sm:text-[25px] font-medium tracking-[-0.025em] text-white">
                      {cat.label}
                    </h2>
                    <p className="text-[14px] text-[#858585] mt-2 leading-[1.55]">
                      {cat.description}
                    </p>
                  </div>

                  <div className="lg:col-span-8 border-t border-white/[0.08]">
                    {cat.tools.map((tool) => (
                      <ToolCard
                        key={tool.slug}
                        tool={tool}
                        onSelect={onNavigateTool}
                      />
                    ))}
                  </div>
                </div>
              ))
            )}
          </section>

          {/* Clear App vs Website Bridge */}
          <AppDownloadBridgeStrip
            onOpenDownloadHub={onOpenDownloadHub}
            onOpenCalendar={onOpenCalendar}
          />
        </main>

        {/* ==================== WEBSITE FOOTER ==================== */}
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
