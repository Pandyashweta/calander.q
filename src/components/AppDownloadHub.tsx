import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  Laptop,
  Loader2,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import {
  DevicePlatform,
  detectDeviceInfo,
} from '../utils/deviceUtils';
import { LegalDocId } from './LegalModal';
import { LandingFooter } from './LandingFooter';

interface AppDownloadHubProps {
  onBack: () => void;
  onOpenCalendar: () => void;
  onOpenLegal: (doc: LegalDocId) => void;
  onOpenAbout: () => void;
  onOpenTools?: (route?: string) => void;
  showToast?: (msg: string) => void;
}

interface PackagedBinaryInfo {
  filename: string;
  url: string;
  sizeBytes: number;
  ext?: string;
}

interface AvailablePackages {
  windows: PackagedBinaryInfo | null;
  macos: PackagedBinaryInfo | null;
  linux: PackagedBinaryInfo | null;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const FEATURE_DEVICES_IMAGE = '/src/assets/images/calander_q_devices_showcase_1795951759652.jpg';

const PLATFORMS: Array<{
  id: DevicePlatform;
  label: string;
  category: 'desktop' | 'mobile';
  appSummary: string;
}> = [
  {
    id: 'windows',
    label: 'Windows',
    category: 'desktop',
    appSummary:
      'Windows 64-bit setup installer (.exe) - installs Calander.Q cleanly with its own icon, Start Menu shortcut, and offline local mode.',
  },
  {
    id: 'macos',
    label: 'macOS',
    category: 'desktop',
    appSummary:
      'Download the macOS desktop app package or install directly to your macOS Dock via Safari (File → Add to Dock) or Chrome/Brave.',
  },
  {
    id: 'ios',
    label: 'iPhone & iPad',
    category: 'mobile',
    appSummary:
      'Open in Safari → tap Share → Add to Home Screen. Launches full-screen with its own app icon and unlocks offline local storage.',
  },
  {
    id: 'android',
    label: 'Android',
    category: 'mobile',
    appSummary:
      'Open in Chrome or Brave → tap Install App (or ⋮ → Install app). Android installs a standalone app directly into your App Drawer & Home Screen.',
  },
  {
    id: 'linux',
    label: 'Linux',
    category: 'desktop',
    appSummary:
      'Download the standalone Linux desktop app package (.AppImage) or install via Chrome, Edge, or Brave as a standalone desktop window.',
  },
];

function formatSizeMb(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  return mb >= 10 ? `${Math.round(mb)} MB` : `${mb.toFixed(1)} MB`;
}

export const AppDownloadHub: React.FC<AppDownloadHubProps> = ({
  onBack,
  onOpenCalendar,
  onOpenLegal,
  onOpenAbout,
  onOpenTools,
  showToast,
}) => {
  const detected = useMemo(() => detectDeviceInfo(), []);
  const isEmbeddedFrame = useMemo(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  }, []);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<DevicePlatform>(detected.platform);
  const [copiedAppLink, setCopiedAppLink] = useState(false);
  const [packagesLoaded, setPackagesLoaded] = useState(false);
  const [packages, setPackages] = useState<AvailablePackages>({
    windows: null,
    macos: null,
    linux: null,
  });
  const [downloadState, setDownloadState] = useState<{
    active: boolean;
    loadedBytes: number;
    totalBytes: number;
    error: string | null;
  }>({ active: false, loadedBytes: 0, totalBytes: 0, error: null });
  const downloadAbortRef = useRef<AbortController | null>(null);
  const { canInstall, isInstalled, install } = usePWAInstall();

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const onScroll = () => setScrolled(el.scrollTop > 32);
    onScroll();
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/downloads/available')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active) return;
        if (data) {
          setPackages({
            windows: data.windows || null,
            macos: data.macos || null,
            linux: data.linux || null,
          });
        }
        setPackagesLoaded(true);
      })
      .catch(() => {
        if (active) setPackagesLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const directInstallUrl = `${origin}/?page=download`;
  const directAppUrl = `${origin}/?open=calendar`;
  const activeMeta = PLATFORMS.find((p) => p.id === selectedPlatform) || PLATFORMS[0];
  const isMobileSelected = activeMeta.category === 'mobile';
  const isCurrentDevice = selectedPlatform === detected.platform;

  const activePackage: PackagedBinaryInfo | null =
    selectedPlatform === 'windows'
      ? packages.windows
      : selectedPlatform === 'macos'
      ? packages.macos
      : selectedPlatform === 'linux'
      ? packages.linux
      : null;

  const copyInstallLink = (url: string, msg: string) => {
    navigator.clipboard?.writeText(url).then(
      () => {
        setCopiedAppLink(true);
        showToast?.(msg);
        window.setTimeout(() => setCopiedAppLink(false), 2200);
      },
      () => showToast?.('Copy the link manually from your address bar.')
    );
  };

  const handleNativeInstall = async () => {
    if (!canInstall) return;
    const outcome = await install();
    if (outcome === 'accepted') {
      showToast?.('Calander.Q installed as a standalone app! Local & offline mode unlocked.');
    }
  };

  const handleCancelDownload = () => {
    downloadAbortRef.current?.abort();
    downloadAbortRef.current = null;
    setDownloadState({ active: false, loadedBytes: 0, totalBytes: 0, error: null });
    showToast?.('Download cancelled.');
  };

  const handleChunkedDownload = async (pkg: PackagedBinaryInfo) => {
    if (downloadState.active) return;

    const controller = new AbortController();
    downloadAbortRef.current = controller;
    const totalBytes = pkg.sizeBytes;
    const CHUNK_SIZE = 8 * 1024 * 1024; // 8 MB chunks stay well under Cloud Run's 32 MB limit
    const totalChunks = Math.ceil(totalBytes / CHUNK_SIZE);
    const buffers: ArrayBuffer[] = new Array(totalChunks);

    setDownloadState({ active: true, loadedBytes: 0, totalBytes, error: null });

    let completedBytes = 0;
    let nextChunkIdx = 0;
    const CONCURRENCY = 3;

    const fetchChunkWithRetry = async (chunkIdx: number): Promise<void> => {
      const start = chunkIdx * CHUNK_SIZE;
      const end = Math.min(start + CHUNK_SIZE - 1, totalBytes - 1);
      const expectedLen = end - start + 1;
      const chunkUrl = `${pkg.url}?start=${start}&end=${end}`;

      let lastErr: Error | null = null;
      for (let attempt = 0; attempt < 3; attempt++) {
        if (controller.signal.aborted) {
          throw new DOMException('Aborted', 'AbortError');
        }
        try {
          const resp = await fetch(chunkUrl, {
            method: 'GET',
            credentials: 'same-origin',
            signal: controller.signal,
          });
          if (!resp.ok) {
            throw new Error(`HTTP ${resp.status}`);
          }
          const buf = await resp.arrayBuffer();
          if (buf.byteLength !== expectedLen) {
            throw new Error(`Incomplete chunk (${buf.byteLength}/${expectedLen} bytes)`);
          }
          buffers[chunkIdx] = buf;
          completedBytes += buf.byteLength;
          setDownloadState({
            active: true,
            loadedBytes: completedBytes,
            totalBytes,
            error: null,
          });
          return;
        } catch (err) {
          if ((err as Error)?.name === 'AbortError') throw err;
          lastErr = err instanceof Error ? err : new Error('Network error');
          if (attempt < 2) {
            await new Promise((r) => window.setTimeout(r, 500 * (attempt + 1)));
          }
        }
      }
      throw lastErr || new Error('Failed to download package chunk');
    };

    try {
      const workers = Array.from({ length: Math.min(CONCURRENCY, totalChunks) }, async () => {
        while (true) {
          const idx = nextChunkIdx++;
          if (idx >= totalChunks) return;
          await fetchChunkWithRetry(idx);
        }
      });

      await Promise.all(workers);

      const mimeType =
        pkg.ext === '.zip'
          ? 'application/zip'
          : pkg.ext === '.exe'
          ? 'application/vnd.microsoft.portable-executable'
          : 'application/octet-stream';

      const blob = new Blob(buffers, { type: mimeType });
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = pkg.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);

      setDownloadState({ active: false, loadedBytes: totalBytes, totalBytes, error: null });
      showToast?.(
        pkg.ext === '.exe'
          ? `Downloaded ${pkg.filename}! Double-click to install Calander.Q.`
          : `Saved ${pkg.filename}!`
      );
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        return;
      }
      const msg =
        err instanceof Error ? err.message : 'Download interrupted. Please try again.';
      setDownloadState({ active: false, loadedBytes: 0, totalBytes: 0, error: msg });
      showToast?.('Download interrupted - please click Download again.');
    } finally {
      downloadAbortRef.current = null;
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={scrollContainerRef}
        style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif" }}
        className="h-screen overflow-y-auto dark-scroll website-dark bg-[#0A0908] text-white selection:bg-white selection:text-[#0A0908]"
      >
        {/* ==================== STICKY TOP NAVIGATION ==================== */}
        <header
          className={`sticky top-0 z-40 h-[64px] bg-[#0A0908]/85 backdrop-blur-md transition-colors ${
            scrolled ? 'border-b border-white/[0.08]' : 'border-b border-transparent'
          }`}
        >
          <div className="max-w-[1080px] mx-auto h-full px-5 sm:px-6 flex items-center justify-between gap-6">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2.5 text-[15px] font-medium tracking-[-0.02em] text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <img
                src="/android-chrome-192x192.png"
                alt=""
                className="w-5 h-5 object-contain shrink-0"
              />
              <span>
                Calander<span className="text-[#B91C1C]">.Q</span>
              </span>
            </button>

            <nav className="hidden md:flex items-center gap-7 text-[14px] font-normal text-[#858585]">
              <button
                type="button"
                onClick={onBack}
                className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                Overview
              </button>
              <a
                href="/tools"
                onClick={(e) => {
                  if (!onOpenTools || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  onOpenTools('/tools');
                }}
                className="hover:text-white transition-colors whitespace-nowrap"
              >
                Tools
              </a>
              <span className="text-white whitespace-nowrap">Download</span>
            </nav>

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
              className="inline-flex items-center justify-center h-[32px] px-3.5 rounded-[8px] text-[13.5px] font-medium cursor-pointer whitespace-nowrap"
            >
              Open Calendar
            </motion.button>
          </div>
        </header>

        {/* ==================== PAGE HEADER & PLATFORM SWITCHER ==================== */}
        <section className="max-w-[1080px] mx-auto px-5 sm:px-6 pt-12 sm:pt-16 pb-10">
          <button
            type="button"
            onClick={onBack}
            className="md:hidden mb-6 inline-flex items-center gap-1.5 text-[13.5px] text-[#858585] hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to overview</span>
          </button>

          <motion.div
            initial={{ opacity: 0.001, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
            className="max-w-[760px]"
          >
            <div className="text-[12px] font-medium uppercase tracking-[0.14em] text-[#858585]">
              Download App · Detected: {detected.label}
              {isInstalled ? ' · Installed App Active' : ''}
            </div>
            <h1 className="mt-3 text-[36px] sm:text-[52px] font-medium tracking-[-0.03em] leading-[1.06]">
              <span className="text-white block">
                Download Calander<span className="text-[#B91C1C]">.Q</span>.
              </span>
              <span className="text-[#858585] block">Run on every device.</span>
            </h1>
            <p className="mt-4 text-[15px] sm:text-[16px] text-[#858585] max-w-[580px] leading-[1.45]">
              Get the packaged desktop app or install directly on your phone for offline local mode
              on Windows, macOS, Linux, iPhone, and Android.
            </p>
          </motion.div>

          {/* Open Underline Platform Switcher */}
          <motion.div
            initial={{ opacity: 0.001, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: EASE_OUT_EXPO }}
            className="mt-10 border-b border-white/[0.08] flex flex-wrap items-center gap-x-6 gap-y-2"
          >
            {PLATFORMS.map((p) => {
              const active = selectedPlatform === p.id;
              const isDetected = detected.platform === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPlatform(p.id)}
                  className={`relative pb-3.5 pt-1 text-[13.5px] font-medium transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap ${
                    active ? 'text-white' : 'text-[#858585] hover:text-white'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    {p.category === 'mobile' ? (
                      <Smartphone className="w-3.5 h-3.5" />
                    ) : (
                      <Laptop className="w-3.5 h-3.5" />
                    )}
                    <span>{p.label}</span>
                    {isDetected && (
                      <span className="text-[11px] font-normal text-[#858585]">(This device)</span>
                    )}
                  </span>
                  {active && (
                    <motion.span
                      layoutId="download-platform-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute left-0 right-0 -bottom-px h-[2px] bg-white"
                    />
                  )}
                </button>
              );
            })}
          </motion.div>
        </section>

        {/* ==================== STANDALONE APP DOWNLOAD SECTION ==================== */}
        <section className="max-w-[1080px] mx-auto px-5 sm:px-6 pt-2 pb-24">
          <motion.div
            id="standalone-app"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16, ease: EASE_OUT_EXPO }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
          >
            <div className="lg:col-span-6 space-y-6">
              <div className="flex items-center gap-4">
                <img
                  src="/android-chrome-192x192.png"
                  alt="Calander.Q app icon"
                  className="w-12 h-12 rounded-[12px] object-contain shrink-0"
                />
                <div>
                  <div className="text-[11.5px] font-medium uppercase tracking-[0.12em] text-[#858585]">
                    Standalone App · Offline &amp; Local Mode
                  </div>
                  <h2 className="mt-1 text-[24px] sm:text-[30px] font-medium tracking-[-0.025em] text-white leading-[1.15]">
                    Calander<span className="text-[#B91C1C]">.Q</span> for {activeMeta.label}
                  </h2>
                </div>
              </div>

              <p className="text-[15px] text-[#858585] leading-[1.6]">
                {activeMeta.appSummary}
              </p>

              {/* Primary Real App Package Download / Native Install */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {isInstalled && isCurrentDevice ? (
                  <span className="inline-flex items-center gap-2 px-4 h-[40px] rounded-[8px] bg-[#163020]/70 text-[#86EFAC] text-[13.5px] font-medium whitespace-nowrap">
                    <Check className="w-4 h-4" />
                    <span>Installed · Local Mode Active</span>
                  </span>
                ) : activePackage ? (
                  <div className="w-full space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        disabled={downloadState.active}
                        onClick={() => void handleChunkedDownload(activePackage)}
                        className="h-[42px] px-5 rounded-[8px] bg-white hover:bg-[#E4E4E7] disabled:opacity-80 text-[#0A0908] text-[13.5px] font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {downloadState.active ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Download className="w-4 h-4" />
                        )}
                        <span>
                          {downloadState.active
                            ? `Downloading… ${Math.min(
                                100,
                                Math.round(
                                  (downloadState.loadedBytes /
                                    Math.max(1, downloadState.totalBytes)) *
                                    100
                                )
                              )}% (${formatSizeMb(downloadState.loadedBytes)} / ${formatSizeMb(
                                downloadState.totalBytes
                              )})`
                            : `Download for ${activeMeta.label} (${activePackage.ext || '.zip'} · ${formatSizeMb(
                                activePackage.sizeBytes
                              )})`}
                        </span>
                      </button>

                      {downloadState.active && (
                        <button
                          type="button"
                          onClick={handleCancelDownload}
                          className="h-[42px] px-3.5 rounded-[8px] bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-[#D4D4D4] hover:text-white text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Cancel</span>
                        </button>
                      )}

                      {!downloadState.active && canInstall && isCurrentDevice && (
                        <button
                          type="button"
                          onClick={() => void handleNativeInstall()}
                          className="h-[42px] px-4 rounded-[8px] bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-white text-[13px] font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>Or install via browser</span>
                        </button>
                      )}
                    </div>

                    {downloadState.active && (
                      <div className="max-w-[380px]">
                        <div className="h-1.5 w-full rounded-full bg-white/[0.1] overflow-hidden">
                          <div
                            className="h-full bg-white transition-all duration-200"
                            style={{
                              width: `${Math.min(
                                100,
                                Math.round(
                                  (downloadState.loadedBytes /
                                    Math.max(1, downloadState.totalBytes)) *
                                    100
                                )
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                    )}

                    {downloadState.error && (
                      <p className="text-[13px] text-red-400">
                        Download failed ({downloadState.error}). Click Download to retry.
                      </p>
                    )}
                  </div>
                ) : !packagesLoaded && !isMobileSelected ? (
                  <span className="h-[42px] px-5 rounded-[8px] bg-white/[0.08] text-white/70 text-[13.5px] font-medium inline-flex items-center">
                    Checking available app package...
                  </span>
                ) : canInstall && isCurrentDevice ? (
                  <button
                    type="button"
                    onClick={() => void handleNativeInstall()}
                    className="h-[42px] px-5 rounded-[8px] bg-white hover:bg-[#E4E4E7] text-[#0A0908] text-[13.5px] font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-4 h-4" />
                    <span>Install Calander.Q App</span>
                  </button>
                ) : isMobileSelected ? (
                  <button
                    type="button"
                    onClick={() =>
                      copyInstallLink(
                        directAppUrl,
                        `Link copied! Open it in ${
                          selectedPlatform === 'ios' ? 'Safari on iPhone/iPad' : 'Chrome on Android'
                        } to install.`
                      )
                    }
                    className="h-[42px] px-5 rounded-[8px] bg-white hover:bg-[#E4E4E7] text-[#0A0908] text-[13.5px] font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copiedAppLink ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                    <span>{copiedAppLink ? 'Link Copied' : 'Copy Link for Phone'}</span>
                  </button>
                ) : isEmbeddedFrame ? (
                  <a
                    href={directInstallUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-[42px] px-5 rounded-[8px] bg-white hover:bg-[#E4E4E7] text-[#0A0908] text-[13.5px] font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Open in browser tab to install</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenCalendar}
                    className="h-[42px] px-5 rounded-[8px] bg-white hover:bg-[#E4E4E7] text-[#0A0908] text-[13.5px] font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Open Calendar &amp; Install from Address Bar</span>
                  </button>
                )}
              </div>

              {selectedPlatform === 'windows' && !activePackage && (
                <p className="text-[13px] text-[#858585]">
                  Or install directly from the address bar in Chrome, Edge, or Brave.
                </p>
              )}

              {selectedPlatform === 'macos' && (
                <p className="text-[13px] text-[#858585]">
                  Safari: File → Add to Dock. Chrome / Brave: click Install in the address bar.
                </p>
              )}

              {selectedPlatform === 'linux' && !activePackage && (
                <p className="text-[13px] text-[#858585]">
                  Open in Chrome, Brave, or Edge and click Install in the address bar.
                </p>
              )}

              {selectedPlatform === 'ios' && (
                <p className="text-[13px] text-[#858585] inline-flex items-center gap-2">
                  <Share className="w-3.5 h-3.5 text-white/70 shrink-0" />
                  <span>Safari → Share → Add to Home Screen.</span>
                </p>
              )}

              {selectedPlatform === 'android' && (
                <p className="text-[13px] text-[#858585]">
                  Chrome / Brave → ⋮ Menu → Install app.
                </p>
              )}
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden aspect-[4/3] rounded-[12px] border border-white/[0.12] bg-[#171615] group shadow-[0_32px_80px_-20px_rgba(0,0,0,0.85)]">
                <img
                  src={FEATURE_DEVICES_IMAGE}
                  alt="Calander.Q standalone desktop laptop and mobile smartphone app"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </div>
          </motion.div>
        </section>

        {/* ==================== FOOTER ==================== */}
        <LandingFooter
          onOpenCalendar={onOpenCalendar}
          onOpenLegal={onOpenLegal}
          onOpenAbout={onOpenAbout}
          onOpenTools={onOpenTools}
        />
      </div>
    </MotionConfig>
  );
};
