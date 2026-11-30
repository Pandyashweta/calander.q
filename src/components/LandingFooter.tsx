import React from 'react';
import { LegalDocId } from './LegalModal';
import { WORLD_CALENDAR_SYSTEMS } from '../data/worldCalendars';

interface LandingFooterProps {
  onOpenCalendar: () => void;
  onOpenLegal: (doc: LegalDocId) => void;
  onOpenAbout?: () => void;
  onOpenDownloadHub?: () => void;
}

export const LandingFooter: React.FC<LandingFooterProps> = ({
  onOpenCalendar,
  onOpenLegal,
  onOpenAbout,
  onOpenDownloadHub,
}) => {
  const handleHomeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!onOpenDownloadHub || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onOpenDownloadHub();
  };

  return (
    <footer className="bg-[#0F0F0F] border-t border-white/[0.1] text-[#858585]">
      <div className="max-w-[1080px] mx-auto px-5 sm:px-6 py-12 sm:py-14 flex flex-col md:flex-row justify-between gap-10">
        {/* Left Column: Brand, Tagline, Credit */}
        <div className="space-y-5 max-w-[340px]">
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

        {/* Right Columns: Product & Legal */}
        <div className="flex flex-wrap gap-10 sm:gap-14">
          <div className="space-y-3 min-w-[120px]">
            <div className="text-[14px] font-medium text-white">Product</div>
            <ul className="space-y-2.5 text-[13.5px]">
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
                  <a href="/" className="hover:text-white transition-colors">
                    Download App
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
              {onOpenAbout && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenAbout}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    About
                  </button>
                </li>
              )}
            </ul>
          </div>

          <div className="space-y-3 min-w-[130px]">
            <div className="text-[14px] font-medium text-white">Legal</div>
            <ul className="space-y-2.5 text-[13.5px]">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacy')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('terms')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Terms of Service
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('contact')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Contact &amp; Support
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
};
