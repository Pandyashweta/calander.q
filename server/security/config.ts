import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..', '..');

export const IS_PRODUCTION = process.env.NODE_ENV === 'production';

export const REQUEST_LIMITS = {
  authJsonBytes: '16kb',
  emailJsonBytes: '32kb',
  waitlistJsonBytes: '8kb',
  syncJsonBytes: '512kb',
  defaultJsonBytes: '64kb',
  maxEventsPerSync: 2000,
  maxPreferencesBytes: 65536,
  maxWaitlistEntries: 10000,
} as const;

export const SESSION_COOKIE_NAME = 'cq_session';
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days (reduced from 30 days)
export const RESET_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes
export const VERIFICATION_CODE_TTL_MS = 15 * 60 * 1000; // 15 minutes

let cachedFirebaseProjectId: string | null = null;

export function getFirebaseProjectId(): string | null {
  if (cachedFirebaseProjectId !== null) return cachedFirebaseProjectId || null;
  if (process.env.FIREBASE_PROJECT_ID) {
    cachedFirebaseProjectId = process.env.FIREBASE_PROJECT_ID.trim();
    return cachedFirebaseProjectId || null;
  }
  try {
    const configPath = path.join(ROOT_DIR, 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8')) as { projectId?: string };
      if (typeof parsed.projectId === 'string' && parsed.projectId.trim()) {
        cachedFirebaseProjectId = parsed.projectId.trim();
        return cachedFirebaseProjectId;
      }
    }
  } catch {
    // ignore malformed config
  }
  cachedFirebaseProjectId = '';
  return null;
}

/**
 * Returns the strict allowlist of CORS origins derived from environment configuration.
 * Same-origin requests are always allowed via Host / X-Forwarded-Host matching.
 */
export function getConfiguredAllowedOrigins(): Set<string> {
  const origins = new Set<string>();

  const envSources = [
    process.env.APP_URL,
    process.env.ALLOWED_ORIGINS,
  ];

  for (const raw of envSources) {
    if (!raw) continue;
    for (const part of raw.split(',')) {
      const trimmed = part.trim().replace(/\/+$/, '');
      if (!trimmed || trimmed === 'MY_APP_URL') continue;
      try {
        const parsed = new URL(trimmed);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
          origins.add(parsed.origin);
        }
      } catch {
        // Ignore invalid origin strings
      }
    }
  }

  if (!IS_PRODUCTION) {
    origins.add('http://localhost:3000');
    origins.add('http://127.0.0.1:3000');
  }

  return origins;
}

export function isAllowedOrigin(origin: string | undefined, hostHeader: string | undefined): boolean {
  if (!origin) return true; // Non-CORS / same-origin navigation without Origin header
  let parsedOrigin: URL;
  try {
    parsedOrigin = new URL(origin);
  } catch {
    return false;
  }

  if (parsedOrigin.protocol !== 'https:' && parsedOrigin.protocol !== 'http:') {
    return false;
  }

  // Allow exact same-host origin (supports Cloud Run, custom domains, localhost)
  if (hostHeader) {
    const normalizedHost = hostHeader.split(',')[0].trim().toLowerCase();
    if (parsedOrigin.host.toLowerCase() === normalizedHost) {
      return true;
    }
  }

  const configured = getConfiguredAllowedOrigins();
  return configured.has(parsedOrigin.origin);
}

export const ALLOWED_DOWNLOAD_FILENAMES = new Set<string>([
  'calander-q-setup-windows-amd64.exe',
  'calander-q-windows-amd64.zip',
  'calander-q-setup-macos-arm64.dmg',
  'calander-q-setup-macos-x64.dmg',
  'calander-q-macos-arm64.zip',
  'calander-q-macos-x64.zip',
  'calander-q-linux-x86_64.AppImage',
  'calander-q-linux-amd64.deb',
  'calander-q-android.apk',
]);

export const DOWNLOAD_CONTENT_TYPES: Record<string, string> = {
  '.exe': 'application/vnd.microsoft.portable-executable',
  '.msi': 'application/x-msi',
  '.dmg': 'application/x-apple-diskimage',
  '.appimage': 'application/octet-stream',
  '.deb': 'application/vnd.debian.binary-package',
  '.zip': 'application/zip',
  '.apk': 'application/vnd.android.package-archive',
};
