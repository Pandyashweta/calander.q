import React from 'react';
import { WORLD_CALENDAR_SYSTEMS } from '../data/worldCalendars';

interface LandingFooterProps {
  onOpenCalendar: () => void;
  onOpenDownloadHub?: () => void;
  compact?: boolean;
}

export const LandingFooter: React.FC<LandingFooterProps> = ({
  onOpenCalendar,
  onOpenDownloadHub,
  compact = false,
}) => {
  const handleHomeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!onOpenDownloadHub || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onOpenDownloadHub();
  };

  return (
    <footer className="bg-[#0F0F0F] border-t border-white/[0.1] text-[#858585] shrink-0">
      <div
        className={`max-w-[1120px] mx-auto px-5 sm:px-8 flex flex-col md:flex-row justify-between gap-6 ${
          compact ? 'py-4 sm:py-5' : 'py-12 sm:py-14 gap-10'
        }`}
      >
        {/* Left Column: Brand, Tagline, Credit */}
        <div className={compact ? 'space-y-1.5' : 'space-y-5'}>
          <a
            href="/"
            onClick={handleHomeClick}
            className="inline-flex items-center gap-2.5 text-[15px] font-medium tracking-[-0.02em] text-white"
          >
            <img
              src="/android-chrome-192x192.png"
              alt=""
              className="w-5 h-5 object-contain shrink-0"
            />
            <span className="font-display">
              Calander<span className="text-[#B91C1C]">.Q</span>
            </span>
          </a>

          <p className="text-[13.5px] leading-[1.45] text-[#858585] max-w-[380px]">
            The universal calendar built for precision. {WORLD_CALENDAR_SYSTEMS.length} curated
            world calendars, regional holidays, Agenda &amp; Focus Timer—no account required.
          </p>

          <div className="pt-1 flex items-center gap-1.5 text-[12.5px] text-[#858585] whitespace-nowrap">
            <span>© 2026</span>
            <span className="text-white font-medium">
              Calander<span className="text-[#B91C1C]">.Q</span>
            </span>
            <span>· Universal Calendar Platform</span>
            <span>· By Pandya Shweta</span>
          </div>
        </div>

        {/* Right Column: Product */}
        <div className="flex flex-wrap gap-10 sm:gap-14">
          <div className="space-y-3 min-w-[140px]">
            <div className="text-[14px] font-medium text-white">Product</div>
            <ul className="space-y-2.5 text-[13.5px]">
              <li>
                {onOpenDownloadHub ? (
                  <button
                    type="button"
                    onClick={onOpenDownloadHub}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Download for Windows
                  </button>
                ) : (
                  <a href="/" className="hover:text-white transition-colors">
                    Download for Windows
                  </a>
                )}
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCalendar}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Open Calendar
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
};
