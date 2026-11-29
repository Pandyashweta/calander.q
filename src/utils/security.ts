/**
 * Isolated client-side security utilities for URL sanitization,
 * safe file upload validation, and launcher origin verification.
 */

export const MAX_ICS_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_ICS_EVENTS_IMPORT = 2000;

/**
 * Validates that an external link uses strictly https: or http:
 * and blocks javascript:, data:, vbscript:, file:, and credentialed URLs.
 */
export function sanitizeExternalUrl(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 2048) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    if (parsed.username || parsed.password) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Validates an app origin strictly before embedding into generated desktop launchers,
 * preventing shell/PowerShell/batch metacharacter injection.
 */
export function sanitizeLauncherOrigin(rawOrigin: string): string {
  const fallback = 'https://calander.q';
  if (!rawOrigin || typeof rawOrigin !== 'string') return fallback;
  try {
    const parsed = new URL(rawOrigin.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return fallback;
    }
    // Strictly allow safe hostname + optional port characters only
    if (!/^[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(parsed.host)) {
      return fallback;
    }
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return fallback;
  }
}

/**
 * Validates an uploaded .ics file before reading it into memory.
 */
export function validateIcsUploadFile(file: File): { ok: true } | { ok: false; message: string } {
  const lowerName = (file.name || '').toLowerCase();
  if (!lowerName.endsWith('.ics')) {
    return { ok: false, message: 'Only standard .ics calendar files are allowed.' };
  }
  if (file.size === 0) {
    return { ok: false, message: 'The selected .ics file is empty.' };
  }
  if (file.size > MAX_ICS_FILE_SIZE_BYTES) {
    return { ok: false, message: 'The .ics file exceeds the 5 MB safety limit.' };
  }
  if (
    file.type &&
    !['text/calendar', 'application/ics', 'text/plain', 'application/octet-stream'].includes(
      file.type.toLowerCase()
    )
  ) {
    return { ok: false, message: 'Unsupported file type. Please choose a valid .ics file.' };
  }
  return { ok: true };
}
