import type express from 'express';
import { getClientIp, logSecurityEvent } from './auditLogger.ts';

interface BucketEntry {
  timestamps: number[];
  blockedUntil?: number;
  violations: number;
}

export interface RateLimitOptions {
  name: string;
  windowMs: number;
  maxRequests: number;
  blockDurationMs?: number;
  keyGenerator?: (req: express.Request) => string;
  message?: string;
}

const stores = new Map<string, Map<string, BucketEntry>>();

// Periodic cleanup to keep memory bounded
const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const bucketMap of stores.values()) {
    for (const [key, entry] of bucketMap.entries()) {
      const latest = entry.timestamps[entry.timestamps.length - 1] || 0;
      const blockedActive = entry.blockedUntil && entry.blockedUntil > now;
      if (!blockedActive && now - latest > 60 * 60 * 1000) {
        bucketMap.delete(key);
      }
    }
  }
}, 5 * 60 * 1000);
cleanupTimer.unref?.();

export function createRateLimiter(options: RateLimitOptions): express.RequestHandler {
  const bucketMap = new Map<string, BucketEntry>();
  stores.set(options.name, bucketMap);

  return (req, res, next) => {
    const now = Date.now();
    const key = options.keyGenerator ? options.keyGenerator(req) : getClientIp(req);
    let entry = bucketMap.get(key);
    if (!entry) {
      entry = { timestamps: [], violations: 0 };
      bucketMap.set(key, entry);
    }

    // Active temporary cooldown after repeated abuse
    if (entry.blockedUntil && entry.blockedUntil > now) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.blockedUntil - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      res.setHeader('X-RateLimit-Limit', String(options.maxRequests));
      res.setHeader('X-RateLimit-Remaining', '0');
      res.status(429).json({
        error: {
          code: 'RATE_LIMITED',
          message: options.message || 'Too many requests. Please wait before trying again.',
          retryAfterSeconds: retryAfterSec,
        },
      });
      return;
    }

    const windowStart = now - options.windowMs;
    entry.timestamps = entry.timestamps.filter((ts) => ts > windowStart);

    if (entry.timestamps.length >= options.maxRequests) {
      entry.violations += 1;
      const oldestInWindow = entry.timestamps[0] || now;
      const cooldownMs =
        options.blockDurationMs && entry.violations >= 3
          ? options.blockDurationMs
          : Math.max(1000, oldestInWindow + options.windowMs - now);

      if (options.blockDurationMs && entry.violations >= 3) {
        entry.blockedUntil = now + options.blockDurationMs;
        logSecurityEvent(
          'warn',
          'ABUSE_DETECTED',
          `Repeated rate-limit violations (${entry.violations}) on bucket "${options.name}"`,
          req
        );
      } else {
        logSecurityEvent(
          'warn',
          'RATE_LIMIT_EXCEEDED',
          `Rate limit exceeded on bucket "${options.name}" (${options.maxRequests}/${Math.round(options.windowMs / 1000)}s)`,
          req
        );
      }

      const retryAfterSec = Math.max(1, Math.ceil(cooldownMs / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      res.setHeader('X-RateLimit-Limit', String(options.maxRequests));
      res.setHeader('X-RateLimit-Remaining', '0');
      res.status(429).json({
        error: {
          code: 'RATE_LIMITED',
          message: options.message || 'Too many requests. Please slow down and try again shortly.',
          retryAfterSeconds: retryAfterSec,
        },
      });
      return;
    }

    entry.timestamps.push(now);
    const remaining = Math.max(0, options.maxRequests - entry.timestamps.length);
    res.setHeader('X-RateLimit-Limit', String(options.maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(remaining));
    next();
  };
}

export const rateLimiters = {
  // General API traffic
  apiGeneral: createRateLimiter({
    name: 'api-general',
    windowMs: 60 * 1000,
    maxRequests: 300,
    blockDurationMs: 2 * 60 * 1000,
  }),
  // Authentication endpoints (login, signup, verify, reset)
  authStrict: createRateLimiter({
    name: 'auth-strict',
    windowMs: 15 * 60 * 1000,
    maxRequests: 25,
    blockDurationMs: 15 * 60 * 1000,
    message: 'Too many authentication attempts. Please try again in a few minutes.',
  }),
  // Password reset / email dispatch
  emailSensitive: createRateLimiter({
    name: 'email-sensitive',
    windowMs: 15 * 60 * 1000,
    maxRequests: 8,
    blockDurationMs: 15 * 60 * 1000,
    message: 'Too many email requests. Please wait before trying again.',
  }),
  // Weather & Geocode external proxy (protects API quotas while supporting live typing)
  externalProxy: createRateLimiter({
    name: 'external-proxy',
    windowMs: 60 * 1000,
    maxRequests: 120,
    blockDurationMs: 2 * 60 * 1000,
    message: 'Too many location or weather lookups. Please wait a moment.',
  }),
  // Waitlist signups
  waitlist: createRateLimiter({
    name: 'waitlist',
    windowMs: 15 * 60 * 1000,
    maxRequests: 10,
    blockDurationMs: 15 * 60 * 1000,
    message: 'Too many waitlist requests. Please try again later.',
  }),
  // Installer downloads (supports chunked byte-range streaming)
  downloads: createRateLimiter({
    name: 'downloads',
    windowMs: 10 * 60 * 1000,
    maxRequests: 500,
    blockDurationMs: 10 * 60 * 1000,
    message: 'Download rate limit reached. Please wait a few minutes.',
  }),
  // Sync writes
  syncWrite: createRateLimiter({
    name: 'sync-write',
    windowMs: 60 * 1000,
    maxRequests: 60,
    blockDurationMs: 2 * 60 * 1000,
  }),
};
