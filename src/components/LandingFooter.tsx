import React from 'react';
import { LegalDocId } from './LegalModal';
import { WORLD_CALENDAR_SYSTEMS } from '../data/worldCalendars';

interface LandingFooterProps {
  onOpenCalendar: () => void;
  onOpenLegal: (doc: LegalDocId) => void;
  onOpenAbout?: () => void;
  onOpenDownloadHub?: () => void;
  onOpenTools?: (route?: string) => void;
}

export const LandingFooter: React.FC<LandingFooterProps> = ({
  onOpenCalendar,
  onOpenDownloadHub,
  onOpenTools,
}) => {
  const handleToolNav = (e: React.MouseEvent<HTMLAnchorElement>, route: string) => {
    if (!onOpenTools || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onOpenTools(route);
  };

  return (
    <footer className="bg-[#0F0F0F] border-t border-white/[0.1] text-[#858585]">

      <div className="max-w-[1080px] mx-auto px-5 sm:px-6 py-12 sm:py-14 flex flex-col md:flex-row justify-between gap-10">
        {/* Left Column: Brand, Tagline, Credit */}
        <div className="space-y-5 max-w-[340px]">
          <a
            href="/"
            className="inline-flex items-center gap-2.5 text-[15px] font-medium tracking-[-0.02em] text-white"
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

          <p className="text-[13.5px] leading-[1.45] text-[#858585]">
            The universal calendar built for precision. {WORLD_CALENDAR_SYSTEMS.length} world
            calendars, holidays, live weather alerts, and world clocks in one quiet workspace.
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-2 text-[12.5px] text-[#858585]">
            <span>© 2026</span>
            <span className="text-white font-medium">
              Calander<span className="text-[#B91C1C]">.Q</span>
            </span>
            <span>· Universal Calendar Platform</span>
            <span>· By Pandya Shweta</span>
          </div>
        </div>

        {/* Right Columns: Navigation, Tools & Product */}
        <div className="flex flex-wrap gap-10 sm:gap-14">
          <div className="space-y-3 min-w-[110px]">
            <div className="text-[14px] font-medium text-white">Navigation</div>
            <ul className="space-y-2.5 text-[13.5px]">
              <li>
                <a href="/#core-features" className="hover:text-white transition-colors">
                  Features
                </a>
              </li>
              <li>
                <a
                  href="/tools"
                  onClick={(e) => handleToolNav(e, '/tools')}
                  className="hover:text-white transition-colors"
                >
                  Calendar Tools
                </a>
              </li>
              <li>
                <a href="/#ways" className="hover:text-white transition-colors">
                  Platforms
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-3 min-w-[140px]">
            <div className="text-[14px] font-medium text-white">Popular Tools</div>
            <ul className="space-y-2.5 text-[13.5px]">
              <li>
                <a
                  href="/tools/date-calculator"
                  onClick={(e) => handleToolNav(e, '/tools/date-calculator')}
                  className="hover:text-white transition-colors"
                >
                  Date Calculator
                </a>
              </li>
              <li>
                <a
                  href="/tools/date-converter"
                  onClick={(e) => handleToolNav(e, '/tools/date-converter')}
                  className="hover:text-white transition-colors"
                >
                  World Date Converter
                </a>
              </li>
              <li>
                <a
                  href="/tools/time-zone-converter"
                  onClick={(e) => handleToolNav(e, '/tools/time-zone-converter')}
                  className="hover:text-white transition-colors"
                >
                  Time Zone Converter
                </a>
              </li>
              <li>
                <a
                  href="/tools/holiday-finder"
                  onClick={(e) => handleToolNav(e, '/tools/holiday-finder')}
                  className="hover:text-white transition-colors"
                >
                  Holiday Finder
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-3 min-w-[115px]">
            <div className="text-[14px] font-medium text-white">Product</div>
            <ul className="space-y-2.5 text-[13.5px]">
              <li>
                <button
                  type="button"
                  onClick={onOpenCalendar}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Open Calendar
                </button>
              </li>
              <li>
                {onOpenDownloadHub ? (
                  <button
                    type="button"
                    onClick={onOpenDownloadHub}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Download App
                  </button>
                ) : (
                  <a href="/?page=download" className="hover:text-white transition-colors">
                    Download App
                  </a>
                )}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
};
