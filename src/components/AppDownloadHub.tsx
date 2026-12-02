import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  AppWindow,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Feather,
  Loader2,
  Monitor,
  RefreshCw,
  WifiOff,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { LandingFooter } from './LandingFooter';
import featureDevicesImage from '../assets/images/calander_q_devices_showcase_1795951759652.jpg';

declare const __AUTO_GITHUB_REPO__: string;
declare const __WINDOWS_INSTALLER_URL__: string;

interface AppDownloadHubProps {
  onOpenCalendar: () => void;
  showToast?: (msg: string) => void;
}

interface PackagedBinaryInfo {
  filename: string;
  url: string;
  chunkUrl?: string;
  sizeBytes?: number;
  sha256?: string;
  ext?: string;
  isDirectExternal?: boolean;
}

const DEFAULT_WINDOWS_FILENAME = 'calander-q-setup-windows-amd64.exe';

function getConfiguredInstallerUrl(): string {
  const envUrl = (
    import.meta.env?.VITE_WINDOWS_INSTALLER_URL ||
    (typeof __WINDOWS_INSTALLER_URL__ === 'string' ? __WINDOWS_INSTALLER_URL__ : '')
  ).trim();
  return envUrl;
}

function getConfiguredGithubRepo(): string {
  const repo = (
    import.meta.env?.VITE_GITHUB_REPO ||
    (typeof __AUTO_GITHUB_REPO__ === 'string' ? __AUTO_GITHUB_REPO__ : '')
  ).trim();
  return repo.replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/i, '').replace(/^\/+|\/+$/g, '');
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const FEATURE_DEVICES_IMAGE = featureDevicesImage;

const DESKTOP_EXPERIENCE_NOTES = [
  {
    id: 'one-click',
    icon: AppWindow,
    title: 'Zero-account, instant workspace',
    description:
      'Open straight into your calendar with 18 curated world calendars, regional holidays, Agenda, and Focus Timer—no sign-up required.',
  },
  {
    id: 'offline',
    icon: WifiOff,
    title: 'Stays ready without Wi-Fi',
    description:
      'Your events, calendars, and preferences stay saved privately on your PC, with optional Google Calendar sync whenever you want.',
  },
  {
    id: 'lightweight',
    icon: Feather,
    title: 'Easy to keep, easy to remove',
    description:
      'One quick 64-bit Windows install with its own Start Menu shortcut—and if you ever uninstall it, Windows removes it cleanly.',
  },
];

function formatSizeMb(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  return mb >= 10 ? `${Math.round(mb)} MB` : `${mb.toFixed(1)} MB`;
}

export const AppDownloadHub: React.FC<AppDownloadHubProps> = ({
  onOpenCalendar,
  showToast,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [activeSlide, setActiveSlide] = useState<'download' | 'about'>('download');
  const [imgError, setImgError] = useState(false);
  const [checkingPackage, setCheckingPackage] = useState(true);
  const [windowsPackage, setWindowsPackage] = useState<PackagedBinaryInfo | null>(null);
  const [downloadState, setDownloadState] = useState<{
    active: boolean;
    loadedBytes: number;
    totalBytes: number;
    completed: boolean;
    error: string | null;
  }>({ active: false, loadedBytes: 0, totalBytes: 0, completed: false, error: null });
  const downloadAbortRef = useRef<AbortController | null>(null);
  const { isInstalled } = usePWAInstall();

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const onScroll = () => setScrolled(el.scrollTop > 28);
    onScroll();
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  const fetchWindowsPackage = async () => {
    setCheckingPackage(true);
    try {
      // 1. Check local / Express backend package endpoint (AI Studio & self-hosted server)
      try {
        const resp = await fetch('/api/downloads/available', { cache: 'no-store' });
        const ct = (resp.headers.get('content-type') || '').toLowerCase();
        if (resp.ok && ct.includes('application/json')) {
          const data = await resp.json();
          if (data?.windows?.url) {
            setWindowsPackage(data.windows as PackagedBinaryInfo);
            return;
          }
        }
      } catch {
        // Static hosts like Vercel don't run /api/downloads/available — continue to hosted fallbacks
      }

      // 2. Check explicit external installer URL (VITE_WINDOWS_INSTALLER_URL)
      const directUrl = getConfiguredInstallerUrl();
      if (directUrl) {
        const parsedName =
          directUrl.split('?')[0].split('/').filter(Boolean).pop() || DEFAULT_WINDOWS_FILENAME;
        setWindowsPackage({
          filename: parsedName.toLowerCase().endsWith('.exe')
            ? parsedName
            : DEFAULT_WINDOWS_FILENAME,
          url: directUrl,
          ext: '.exe',
          isDirectExternal: true,
        });
        return;
      }

      // 3. Auto-discover latest Windows .exe from connected GitHub Releases (works automatically on Vercel)
      const githubRepo = getConfiguredGithubRepo();
      if (githubRepo && githubRepo.includes('/')) {
        try {
          let relResp = await fetch(
            `https://api.github.com/repos/${githubRepo}/releases/latest`,
            { headers: { Accept: 'application/vnd.github+json' } }
          );
          let releaseData: { assets?: Array<{ name?: string; browser_download_url?: string; size?: number }> } | null = null;
          if (relResp.ok) {
            releaseData = await relResp.json();
          } else if (relResp.status === 404) {
            // Also check prereleases / drafts list if no "latest" tag is marked
            const listResp = await fetch(
              `https://api.github.com/repos/${githubRepo}/releases?per_page=5`,
              { headers: { Accept: 'application/vnd.github+json' } }
            );
            if (listResp.ok) {
              const list = await listResp.json();
              if (Array.isArray(list) && list.length > 0) {
                releaseData = list.find((r) =>
                  Array.isArray(r?.assets) &&
                  r.assets.some((a: { name?: string }) =>
                    typeof a?.name === 'string' && a.name.toLowerCase().endsWith('.exe')
                  )
                ) || null;
              }
            }
          } else if (relResp.status === 403) {
            // GitHub API rate-limited — still provide the canonical latest release download URL
            setWindowsPackage({
              filename: DEFAULT_WINDOWS_FILENAME,
              url: `https://github.com/${githubRepo}/releases/latest/download/${DEFAULT_WINDOWS_FILENAME}`,
              ext: '.exe',
              isDirectExternal: true,
            });
            return;
          }

          const exeAsset = releaseData?.assets?.find(
            (a) => typeof a?.name === 'string' && a.name.toLowerCase().endsWith('.exe')
          );
          if (exeAsset?.browser_download_url) {
            setWindowsPackage({
              filename: exeAsset.name || DEFAULT_WINDOWS_FILENAME,
              url: exeAsset.browser_download_url,
              sizeBytes: typeof exeAsset.size === 'number' && exeAsset.size > 0 ? exeAsset.size : undefined,
              ext: '.exe',
              isDirectExternal: true,
            });
            return;
          }
        } catch {
          // fall through cleanly
        }
      }

      setWindowsPackage(null);
    } finally {
      setCheckingPackage(false);
    }
  };

  useEffect(() => {
    void fetchWindowsPackage();
  }, []);

  const handleCancelDownload = () => {
    downloadAbortRef.current?.abort();
    downloadAbortRef.current = null;
    setDownloadState({
      active: false,
      loadedBytes: 0,
      totalBytes: 0,
      completed: false,
      error: null,
    });
    showToast?.('Download cancelled.');
  };

  const handleChunkedDownload = async (initialPkg: PackagedBinaryInfo) => {
    if (downloadState.active) return;

    // External hosted installer (GitHub Releases / CDN) downloads directly via the browser
    if (initialPkg.isDirectExternal || !initialPkg.chunkUrl || !initialPkg.sizeBytes) {
      const link = document.createElement('a');
      link.href = initialPkg.url;
      link.download = initialPkg.filename;
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setDownloadState({
        active: false,
        loadedBytes: initialPkg.sizeBytes || 0,
        totalBytes: initialPkg.sizeBytes || 0,
        completed: true,
        error: null,
      });
      showToast?.(`Downloading ${initialPkg.filename}…`);
      return;
    }

    const controller = new AbortController();
    downloadAbortRef.current = controller;

    // Always fetch latest verified package metadata so stale tabs never download a partial file
    let pkg = initialPkg;
    try {
      const metaResp = await fetch('/api/downloads/available', {
        cache: 'no-store',
        signal: controller.signal,
      });
      const ct = (metaResp.headers.get('content-type') || '').toLowerCase();
      if (metaResp.ok && ct.includes('application/json')) {
        const metaData = await metaResp.json();
        if (metaData?.windows?.sizeBytes) {
          pkg = metaData.windows as PackagedBinaryInfo;
          setWindowsPackage(pkg);
        }
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
    }

    const totalBytes = pkg.sizeBytes || 0;
    if (totalBytes <= 0) {
      window.location.href = pkg.url;
      return;
    }
    const CHUNK_SIZE = 4 * 1024 * 1024; // 4 MB binary chunks stay safely inside all proxy limits
    const totalChunks = Math.ceil(totalBytes / CHUNK_SIZE);
    const assembled = new Uint8Array(totalBytes);
    const receivedFlags = new Uint8Array(totalChunks);

    setDownloadState({
      active: true,
      loadedBytes: 0,
      totalBytes,
      completed: false,
      error: null,
    });

    let completedBytes = 0;
    let nextChunkIdx = 0;
    const CONCURRENCY = 2;

    const baseChunkEndpoint = pkg.chunkUrl || '/api/downloads/chunk?target=windows';
    const sep = baseChunkEndpoint.includes('?') ? '&' : '?';

    const fetchChunkWithRetry = async (chunkIdx: number): Promise<void> => {
      const start = chunkIdx * CHUNK_SIZE;
      const end = Math.min(start + CHUNK_SIZE - 1, totalBytes - 1);
      const expectedLen = end - start + 1;
      const chunkUrl = `${baseChunkEndpoint}${sep}start=${start}&end=${end}&expectedTotal=${totalBytes}`;

      let lastErr: Error | null = null;
      for (let attempt = 0; attempt < 3; attempt++) {
        if (controller.signal.aborted) {
          throw new DOMException('Aborted', 'AbortError');
        }
        try {
          const resp = await fetch(chunkUrl, {
            method: 'GET',
            credentials: 'same-origin',
            cache: 'no-store',
            signal: controller.signal,
          });
          if (!resp.ok) {
            throw new Error(`HTTP ${resp.status}`);
          }
          const contentType = (resp.headers.get('content-type') || '').toLowerCase();
          if (contentType.includes('text/html')) {
            throw new Error('Download was interrupted by a network proxy');
          }
          const buf = await resp.arrayBuffer();
          if (buf.byteLength !== expectedLen) {
            throw new Error(`Incomplete chunk (${buf.byteLength}/${expectedLen} bytes)`);
          }
          assembled.set(new Uint8Array(buf), start);
          if (!receivedFlags[chunkIdx]) {
            receivedFlags[chunkIdx] = 1;
            completedBytes += buf.byteLength;
          }
          setDownloadState({
            active: true,
            loadedBytes: completedBytes,
            totalBytes,
            completed: false,
            error: null,
          });
          return;
        } catch (err) {
          if ((err as Error)?.name === 'AbortError') throw err;
          lastErr = err instanceof Error ? err : new Error('Network error');
          if (attempt < 2) {
            await new Promise((r) => window.setTimeout(r, 600 * (attempt + 1)));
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

      if (completedBytes !== totalBytes || receivedFlags.some((f) => f !== 1)) {
        throw new Error('Installer download was incomplete');
      }

      // Verify exact SHA-256 checksum before saving to disk so Windows NSIS integrity always passes
      if (pkg.sha256 && typeof crypto !== 'undefined' && crypto.subtle) {
        const digestBuf = await crypto.subtle.digest('SHA-256', assembled);
        const actualSha256 = Array.from(new Uint8Array(digestBuf))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
        if (actualSha256 !== pkg.sha256.toLowerCase()) {
          throw new Error('Checksum mismatch — file corrupted in transit');
        }
      }

      const mimeType =
        pkg.ext === '.zip'
          ? 'application/zip'
          : pkg.ext === '.exe'
          ? 'application/vnd.microsoft.portable-executable'
          : 'application/octet-stream';

      const blob = new Blob([assembled], { type: mimeType });
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = pkg.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);

      setDownloadState({
        active: false,
        loadedBytes: totalBytes,
        totalBytes,
        completed: true,
        error: null,
      });
      showToast?.(`Verified & saved ${pkg.filename}. Double-click to install on Windows.`);
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        return;
      }
      const msg =
        err instanceof Error ? err.message : 'Download interrupted. Please try again.';
      setDownloadState({
        active: false,
        loadedBytes: 0,
        totalBytes: 0,
        completed: false,
        error: msg,
      });
      showToast?.('Download failed integrity check — please click Download again.');
    } finally {
      downloadAbortRef.current = null;
    }
  };

  const progressPct = downloadState.active
    ? Math.min(
        100,
        Math.round((downloadState.loadedBytes / Math.max(1, downloadState.totalBytes)) * 100)
      )
    : 0;

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={scrollContainerRef}
        className="h-dvh overflow-hidden flex flex-col justify-between website-dark bg-[#0A0908] text-[#F5F5F4] selection:bg-white selection:text-[#0A0908]"
      >
        {/* ==================== TOP NAVIGATION ==================== */}
        <header
          className={`shrink-0 z-40 h-[58px] bg-[#0A0908]/92 backdrop-blur-md transition-colors ${
            scrolled ? 'border-b border-white/[0.08]' : 'border-b border-white/[0.06]'
          }`}
        >
          <div className="max-w-[1120px] mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-4 sm:gap-8">
            <button
              type="button"
              onClick={() => {
                setActiveSlide('download');
                scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
              }}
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
                onClick={() => setActiveSlide('download')}
                className={`h-[32px] px-3 sm:px-3.5 rounded-[7px] text-[13.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  activeSlide === 'download'
                    ? 'bg-white/[0.12] text-white'
                    : 'text-[#A19F9A] hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                Download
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
              animate={{
                backgroundColor: scrolled ? '#FFFFFF' : 'rgba(255, 255, 255, 0.08)',
                color: scrolled ? '#0A0908' : '#FFFFFF',
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
              className="inline-flex items-center justify-center h-[36px] px-3.5 sm:px-4 rounded-[8px] text-[13.5px] font-medium cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            >
              Open Calendar
            </motion.button>
          </div>
        </header>

        {/* ==================== HORIZONTAL SLIDER: DOWNLOAD & ABOUT ==================== */}
        <main className="relative flex-1 min-h-0 flex items-center overflow-hidden">
          <div className="w-full max-w-[1120px] mx-auto px-5 sm:px-8 py-4 sm:py-6 relative">
            <AnimatePresence mode="wait" initial={false}>
              {activeSlide === 'download' ? (
                <motion.section
                  key="slide-download"
                  initial={{ opacity: 0, x: -36 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -36 }}
                  transition={{ duration: 0.32, ease: EASE_OUT_EXPO }}
                  className="relative"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
                    {/* Left Column: Copy & Single Windows Installer Action */}
                    <div className="lg:col-span-6 flex flex-col justify-center">
                      {isInstalled && (
                        <div className="text-[13px] text-[#86EFAC] tracking-[0.01em] mb-3">
                          Installed App Active
                        </div>
                      )}

                      <h1 className="font-display text-[36px] sm:text-[50px] font-semibold tracking-[-0.03em] leading-[1.06] text-white [text-wrap:balance]">
                        Download Calander<span className="text-[#B91C1C]">.Q</span> for Windows.
                      </h1>

                      <p className="mt-4 text-[15.5px] sm:text-[16px] text-[#A19F9A] leading-[1.55] max-w-[440px]">
                        Standalone offline desktop calendar with 18 curated world calendars, Agenda &amp; Focus Timer, and zero account required.
                      </p>

                      {/* Primary Single Windows Package Download Area */}
                      <div className="mt-8 space-y-3.5">
                        <div className="flex flex-wrap items-center gap-3">
                          {isInstalled ? (
                            <button
                              type="button"
                              onClick={onOpenCalendar}
                              className="h-[46px] px-6 rounded-[8px] bg-white hover:bg-[#E7E5E4] text-[#0A0908] text-[14px] font-semibold inline-flex items-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                            >
                              <Check className="w-4 h-4 shrink-0" />
                              <span>Open Calendar</span>
                            </button>
                          ) : windowsPackage ? (
                            <>
                              <button
                                type="button"
                                disabled={downloadState.active}
                                onClick={() => void handleChunkedDownload(windowsPackage)}
                                className="h-[46px] px-6 rounded-[8px] bg-white hover:bg-[#E7E5E4] disabled:opacity-85 text-[#0A0908] text-[14px] font-semibold inline-flex items-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                              >
                                {downloadState.active ? (
                                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                                ) : downloadState.completed ? (
                                  <Check className="w-4 h-4 shrink-0" />
                                ) : (
                                  <Download className="w-4 h-4 shrink-0" />
                                )}
                                <span className="tabular-nums">
                                  {downloadState.active
                                    ? `Downloading… ${progressPct}% (${formatSizeMb(
                                        downloadState.loadedBytes
                                      )} / ${formatSizeMb(downloadState.totalBytes)})`
                                    : downloadState.completed
                                    ? windowsPackage.sizeBytes
                                      ? `Download Again (${formatSizeMb(windowsPackage.sizeBytes)})`
                                      : 'Download Again (.exe)'
                                    : windowsPackage.sizeBytes
                                    ? `Download .exe (${formatSizeMb(windowsPackage.sizeBytes)})`
                                    : 'Download .exe'}
                                </span>
                              </button>

                              {downloadState.active && (
                                <button
                                  type="button"
                                  onClick={handleCancelDownload}
                                  className="h-[46px] px-4 rounded-[8px] bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] text-[#E5E5E5] hover:text-white text-[13.5px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                                >
                                  <X className="w-4 h-4 shrink-0" />
                                  <span>Cancel</span>
                                </button>
                              )}
                            </>
                          ) : checkingPackage ? (
                            <div className="h-[46px] px-5 rounded-[8px] bg-white/[0.07] border border-white/[0.1] text-[#D6D3D1] text-[14px] font-medium inline-flex items-center gap-2.5 whitespace-nowrap">
                              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                              <span>Checking package…</span>
                            </div>
                          ) : (
                            <div className="flex flex-wrap items-center gap-3">
                              <button
                                type="button"
                                onClick={() => void fetchWindowsPackage()}
                                className="h-[46px] px-5 rounded-[8px] bg-white hover:bg-[#E7E5E4] text-[#0A0908] text-[14px] font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                              >
                                <RefreshCw className="w-4 h-4 shrink-0" />
                                <span>Retry</span>
                              </button>
                              <button
                                type="button"
                                onClick={onOpenCalendar}
                                className="h-[46px] px-5 rounded-[8px] bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] text-white text-[14px] font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                              >
                                <span>Open Calendar</span>
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Download Progress Bar */}
                        {downloadState.active && (
                          <div className="max-w-[380px] space-y-1.5">
                            <div className="h-1.5 w-full rounded-full bg-white/[0.1] overflow-hidden">
                              <div
                                className="h-full bg-white transition-all duration-200"
                                style={{ width: `${progressPct}%` }}
                              />
                            </div>
                            <p className="text-[12px] text-[#9A9893] font-mono-tabular">
                              Saving {windowsPackage?.filename}…
                            </p>
                          </div>
                        )}

                        {/* Error Message */}
                        {downloadState.error && (
                          <p role="alert" className="text-[13px] text-[#F87171]">
                            Download failed ({downloadState.error}). Try again.
                          </p>
                        )}

                        {/* Single Direct Meta Line */}
                        <p className="pt-0.5 text-[12.5px] text-[#8C8A86] leading-[1.5]">
                          Windows 10 &amp; 11 (64-bit) · On macOS, Linux, or mobile, use{' '}
                          <button
                            type="button"
                            onClick={onOpenCalendar}
                            className="text-[#D6D3D1] hover:text-white underline underline-offset-4 cursor-pointer transition-colors"
                          >
                            Open Calendar
                          </button>
                          .
                        </p>
                      </div>
                    </div>

                    {/* Right Column: Showcase Image + Right Slide Arrow */}
                    <div className="lg:col-span-6 flex relative">
                      <div className="relative w-full overflow-hidden aspect-[4/3] lg:aspect-auto lg:h-[min(44dvh,360px)] rounded-[14px] border border-white/[0.1] bg-[#141312] group">
                        {imgError ? (
                          <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-8 text-center bg-[#141312]">
                            <Monitor className="w-8 h-8 text-[#8C8A86]" />
                            <div className="font-display text-[18px] font-medium text-white">
                              Calander<span className="text-[#B91C1C]">.Q</span> for Windows
                            </div>
                            <p className="text-[13px] text-[#8C8A86] max-w-[280px]">
                              Standalone 64-bit desktop workspace with offline storage.
                            </p>
                          </div>
                        ) : (
                          <img
                            src={FEATURE_DEVICES_IMAGE}
                            alt="Calander.Q desktop workspace on laptop"
                            referrerPolicy="no-referrer"
                            onError={() => setImgError(true)}
                            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                          />
                        )}

                        {/* Right-side Arrow to Slide to About */}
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
                      onClick={() => setActiveSlide('download')}
                      aria-label="Back to Download"
                      className="inline-flex items-center gap-1.5 h-[34px] px-3 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-[#E5E5E5] hover:text-white text-[13px] font-medium transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Back to Download</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
                    <div className="lg:col-span-5">
                      <h2 className="font-display text-[26px] sm:text-[32px] font-semibold tracking-[-0.025em] leading-[1.15] text-white [text-wrap:balance]">
                        Made to live on your desktop.
                      </h2>
                      <p className="mt-4 text-[15px] text-[#9A9893] leading-[1.6] max-w-[360px]">
                        Your calendar shouldn&apos;t get lost under twenty browser tabs or stall the
                        moment your connection drops.
                      </p>
                      <p className="mt-6 text-[13px] text-[#787672]">
                        Calander.Q 1.0 · Free for Windows
                      </p>
                    </div>

                    <div className="lg:col-span-7 divide-y divide-white/[0.08] border-t border-white/[0.08] lg:border-t-0">
                      {DESKTOP_EXPERIENCE_NOTES.map((item, idx) => {
                        const Icon = item.icon;
                        return (
                          <div
                            key={item.id}
                            className={`flex items-start gap-4 ${
                              idx === 0 ? 'pt-3 lg:pt-0 pb-4' : 'py-4'
                            } ${idx === DESKTOP_EXPERIENCE_NOTES.length - 1 ? 'pb-0' : ''}`}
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
                onClick={() => setActiveSlide('download')}
                aria-label="Show Download slide"
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  activeSlide === 'download' ? 'w-6 bg-white' : 'w-2 bg-white/25 hover:bg-white/45'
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

        {/* ==================== FOOTER ==================== */}
        <LandingFooter
          compact
          onOpenCalendar={onOpenCalendar}
          onOpenDownloadHub={() => {
            setActiveSlide('download');
            scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      </div>
    </MotionConfig>
  );
};
