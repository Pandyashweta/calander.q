import crypto from 'crypto';
import type express from 'express';
import fs from 'fs';
import path from 'path';
import { getFirebaseProjectId, isAllowedOrigin, REQUEST_LIMITS } from './config.ts';
import { logSecurityEvent } from './auditLogger.ts';

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Recursively strips prototype-pollution keys from untrusted JSON payloads.
 */
export function stripDangerousKeys<T>(input: T, depth = 0): T {
  if (depth > 12 || input === null || typeof input !== 'object') {
    return input;
  }
  if (Array.isArray(input)) {
    return input.map((item) => stripDangerousKeys(item, depth + 1)) as unknown as T;
  }
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    if (FORBIDDEN_KEYS.has(k)) continue;
    clean[k] = stripDangerousKeys(v, depth + 1);
  }
  return clean as T;
}

export function isValidEmail(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length <= 254 && EMAIL_REGEX.test(value.trim());
}

export function validatePasswordStrength(value: unknown): string | null {
  if (typeof value !== 'string') return 'Password is required.';
  if (value.length < 8) return 'Password must be at least 8 characters long.';
  if (value.length > 128) return 'Password must be 128 characters or fewer.';
  return null;
}

/**
 * Validates that a URL uses strictly https: or http: and blocks javascript:, data:, or loopback/private SSRF targets.
 */
export function sanitizePublicHttpUrl(raw: unknown, allowHttp = false): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 2048) return null;
  try {
    const parsed = new URL(trimmed);
    const allowedProtocols = allowHttp ? ['https:', 'http:'] : ['https:'];
    if (!allowedProtocols.includes(parsed.protocol)) return null;
    if (parsed.username || parsed.password) return null;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      /^127\./.test(host) ||
      /^10\./.test(host) ||
      /^169\.254\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Validates coordinates strictly within geographic bounds.
 */
export function parseCoordinates(
  latRaw: unknown,
  lngRaw: unknown
): { lat: number; lng: number } | null {
  const lat = Number(latRaw);
  const lng = Number(lngRaw);
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return null;
  }
  return { lat, lng };
}

/**
 * Resolves a filename strictly inside a base directory, rejecting path traversal and symlinks.
 */
export function resolveConfinedFile(baseDir: string, requestedName: string): string | null {
  if (!requestedName || typeof requestedName !== 'string') return null;
  if (
    requestedName.includes('\0') ||
    requestedName.includes('/') ||
    requestedName.includes('\\') ||
    requestedName.includes('..')
  ) {
    return null;
  }

  const normalizedBase = path.resolve(baseDir);
  const resolved = path.resolve(normalizedBase, requestedName);
  if (!resolved.startsWith(normalizedBase + path.sep)) {
    return null;
  }

  if (fs.existsSync(resolved)) {
    try {
      const stat = fs.lstatSync(resolved);
      if (stat.isSymbolicLink() || !stat.isFile()) {
        return null;
      }
      const realBase = fs.realpathSync(normalizedBase);
      const realTarget = fs.realpathSync(resolved);
      if (!realTarget.startsWith(realBase + path.sep)) {
        return null;
      }
    } catch {
      return null;
    }
  }

  return resolved;
}

/**
 * Validates that a cookie-authenticated or browser state-changing API request
 * comes from an allowed Origin/Host or carries a custom AJAX header (CSRF defense).
 */
export function csrfProtectionMiddleware(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): void {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    next();
    return;
  }

  const origin = req.headers.origin;
  const referer = req.headers.referer;
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host;
  const hasCookie = Boolean(req.headers.cookie && req.headers.cookie.includes('cq_session='));
  const hasAuthHeader = Boolean(req.headers.authorization?.startsWith('Bearer '));
  const hasCustomHeader = Boolean(req.headers['x-requested-with']);

  // If Origin is present, it MUST match our allowed origin / Host policy
  if (origin && !isAllowedOrigin(origin, host)) {
    logSecurityEvent('warn', 'CSRF_BLOCKED', `Rejected state-changing request with invalid Origin: ${origin}`, req);
    res.status(403).json({ error: { message: 'Cross-site request blocked.' } });
    return;
  }

  // If Referer is present without Origin, validate its origin too
  if (!origin && referer) {
    try {
      const refOrigin = new URL(referer).origin;
      if (!isAllowedOrigin(refOrigin, host)) {
        logSecurityEvent('warn', 'CSRF_BLOCKED', `Rejected state-changing request with invalid Referer: ${refOrigin}`, req);
        res.status(403).json({ error: { message: 'Cross-site request blocked.' } });
        return;
      }
    } catch {
      logSecurityEvent('warn', 'CSRF_BLOCKED', 'Rejected state-changing request with malformed Referer', req);
      res.status(403).json({ error: { message: 'Cross-site request blocked.' } });
      return;
    }
  }

  // Cookie-authenticated mutations require either a validated Origin or custom X-Requested-With header
  if (hasCookie && !hasAuthHeader && !origin && !hasCustomHeader) {
    logSecurityEvent('warn', 'CSRF_BLOCKED', 'Cookie-authenticated mutation missing Origin and X-Requested-With header', req);
    res.status(403).json({ error: { message: 'Missing CSRF protection headers.' } });
    return;
  }

  next();
}

/**
 * Parses a named cookie from the raw Cookie header safely.
 */
export function parseCookie(cookieHeader: string | undefined, name: string): string | null {
  if (!cookieHeader) return null;
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const eqIdx = pair.indexOf('=');
    if (eqIdx === -1) continue;
    const key = pair.slice(0, eqIdx).trim();
    if (key === name) {
      try {
        return decodeURIComponent(pair.slice(eqIdx + 1).trim());
      } catch {
        return null;
      }
    }
  }
  return null;
}

/**
 * Sanitizes synced calendar events payload before persisting.
 */
export function validateSyncedEventsPayload(raw: unknown): { ok: true; events: unknown[] } | { ok: false; message: string } {
  if (!Array.isArray(raw)) {
    return { ok: false, message: 'Events payload must be an array.' };
  }
  if (raw.length > REQUEST_LIMITS.maxEventsPerSync) {
    return { ok: false, message: `Too many events (max ${REQUEST_LIMITS.maxEventsPerSync}).` };
  }
  const cleanEvents: unknown[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const obj = stripDangerousKeys(item as Record<string, unknown>);
    if (typeof obj.id !== 'string' || typeof obj.title !== 'string' || typeof obj.startDate !== 'string') {
      continue;
    }
    cleanEvents.push({
      ...obj,
      id: obj.id.slice(0, 128),
      title: obj.title.slice(0, 300),
      location: typeof obj.location === 'string' ? obj.location.slice(0, 300) : undefined,
      notes: typeof obj.notes === 'string' ? obj.notes.slice(0, 4000) : undefined,
    });
  }
  return { ok: true, events: cleanEvents };
}

/**
 * Sanitizes synced user preferences payload before persisting.
 */
export function validateSyncedPreferencesPayload(
  raw: unknown
): { ok: true; preferences: Record<string, unknown> } | { ok: false; message: string } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, message: 'Preferences payload must be an object.' };
  }
  const clean = stripDangerousKeys(raw as Record<string, unknown>);
  const serialized = JSON.stringify(clean);
  if (serialized.length > REQUEST_LIMITS.maxPreferencesBytes) {
    return { ok: false, message: 'Preferences payload exceeds maximum allowed size.' };
  }
  return { ok: true, preferences: clean };
}

// ==================== FIREBASE ID TOKEN RS256 VERIFIER ====================

interface CachedCerts {
  certs: Record<string, string>;
  expiresAt: number;
}

let googleCertsCache: CachedCerts | null = null;

async function fetchGoogleFirebaseCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (googleCertsCache && googleCertsCache.expiresAt > now) {
    return googleCertsCache.certs;
  }

  const resp = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com',
    {
      method: 'GET',
      signal: AbortSignal.timeout(5000),
    }
  );
  if (!resp.ok) {
    throw new Error('Unable to fetch Firebase verification certificates.');
  }

  const cacheControl = resp.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSec = maxAgeMatch ? Math.min(86400, Math.max(60, Number(maxAgeMatch[1]))) : 3600;
  const certs = (await resp.json()) as Record<string, string>;

  googleCertsCache = {
    certs,
    expiresAt: now + maxAgeSec * 1000,
  };
  return certs;
}

function base64UrlDecode(segment: string): Buffer {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (normalized.length % 4)) % 4;
  return Buffer.from(normalized + '='.repeat(padLen), 'base64');
}

export interface VerifiedFirebaseIdentity {
  uid: string;
  email: string;
  emailVerified: boolean;
  name: string;
  picture?: string;
}

/**
 * Cryptographically verifies a Firebase Auth ID token (RS256) against Google's
 * official public X.509 signing certificates, verifying signature, issuer, audience,
 * expiration, and subject.
 */
export async function verifyFirebaseIdToken(idToken: string): Promise<VerifiedFirebaseIdentity> {
  if (!idToken || typeof idToken !== 'string' || idToken.length > 8192) {
    throw new Error('Missing or invalid authentication token.');
  }

  const projectId = getFirebaseProjectId();
  if (!projectId) {
    throw new Error('Firebase authentication is not configured on this server.');
  }

  const parts = idToken.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed authentication token.');
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  const header = JSON.parse(base64UrlDecode(headerB64).toString('utf8')) as {
    alg?: string;
    kid?: string;
  };
  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Unsupported authentication token algorithm.');
  }

  const certs = await fetchGoogleFirebaseCerts();
  const certPem = certs[header.kid];
  if (!certPem) {
    throw new Error('Authentication token signing key not recognized.');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();

  const signature = base64UrlDecode(signatureB64);
  if (!verifier.verify(certPem, signature)) {
    throw new Error('Invalid authentication token signature.');
  }

  const payload = JSON.parse(base64UrlDecode(payloadB64).toString('utf8')) as {
    iss?: string;
    aud?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    auth_time?: number;
    email?: string;
    email_verified?: boolean;
    name?: string;
    picture?: string;
  };

  const nowSec = Math.floor(Date.now() / 1000);
  const expectedIssuer = `https://securetoken.google.com/${projectId}`;

  if (payload.iss !== expectedIssuer) {
    throw new Error('Authentication token issuer mismatch.');
  }
  if (payload.aud !== projectId) {
    throw new Error('Authentication token audience mismatch.');
  }
  if (!payload.sub || typeof payload.sub !== 'string' || payload.sub.length > 128) {
    throw new Error('Authentication token subject missing.');
  }
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) {
    throw new Error('Authentication token has expired.');
  }
  if (typeof payload.iat !== 'number' || payload.iat > nowSec + 300) {
    throw new Error('Authentication token issued-at time is invalid.');
  }
  if (!payload.email || !isValidEmail(payload.email)) {
    throw new Error('Verified email address missing in token.');
  }

  return {
    uid: payload.sub,
    email: payload.email.toLowerCase().trim(),
    emailVerified: Boolean(payload.email_verified),
    name: typeof payload.name === 'string' ? payload.name.trim().slice(0, 120) : '',
    picture: sanitizePublicHttpUrl(payload.picture) || undefined,
  };
}
