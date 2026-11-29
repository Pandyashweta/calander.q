import type express from 'express';

export type SecurityEventCategory =
  | 'AUTH_FAILURE'
  | 'AUTH_LOCKOUT'
  | 'AUTH_SUCCESS'
  | 'OAUTH_REJECTED'
  | 'RATE_LIMIT_EXCEEDED'
  | 'ABUSE_DETECTED'
  | 'CSRF_BLOCKED'
  | 'CORS_BLOCKED'
  | 'INVALID_INPUT'
  | 'FILE_ACCESS_DENIED'
  | 'UPSTREAM_ERROR'
  | 'SERVER_ERROR';

export interface SecurityEvent {
  timestamp: string;
  severity: 'info' | 'warn' | 'error';
  category: SecurityEventCategory;
  ip: string;
  method?: string;
  path?: string;
  detail: string;
}

const SENSITIVE_KEY_PATTERN = /(pass(word)?|token|secret|authorization|cookie|api[-_]?key|credential|code|salt|hash)/i;
const MAX_RECENT_EVENTS = 200;
const recentSecurityEvents: SecurityEvent[] = [];

export function getClientIp(req: express.Request): string {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim().slice(0, 64);
  }
  return (req.socket?.remoteAddress || req.ip || 'unknown').slice(0, 64);
}

/**
 * Strips any credential-like fragments or control characters from log messages.
 */
function sanitizeLogDetail(detail: string): string {
  return detail
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]')
    .replace(/(key|token|password|secret)=[^&\s]+/gi, '$1=[REDACTED]')
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, '[REDACTED_KEY]')
    .slice(0, 240);
}

export function redactObject<T>(value: T): T {
  if (!value || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((item) => redactObject(item)) as unknown as T;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (SENSITIVE_KEY_PATTERN.test(k)) {
      out[k] = '[REDACTED]';
    } else if (v && typeof v === 'object') {
      out[k] = redactObject(v);
    } else {
      out[k] = v;
    }
  }
  return out as T;
}

export function logSecurityEvent(
  severity: 'info' | 'warn' | 'error',
  category: SecurityEventCategory,
  detail: string,
  req?: express.Request
): void {
  const event: SecurityEvent = {
    timestamp: new Date().toISOString(),
    severity,
    category,
    ip: req ? getClientIp(req) : 'internal',
    method: req?.method,
    path: req?.path?.slice(0, 120),
    detail: sanitizeLogDetail(detail),
  };

  recentSecurityEvents.unshift(event);
  if (recentSecurityEvents.length > MAX_RECENT_EVENTS) {
    recentSecurityEvents.length = MAX_RECENT_EVENTS;
  }

  const line = `[security:${event.category}] ip=${event.ip}${event.method ? ` ${event.method} ${event.path}` : ''} — ${event.detail}`;
  if (severity === 'error') {
    console.error(line);
  } else if (severity === 'warn') {
    console.warn(line);
  }
}

export function getRecentSecurityEventsCount(): number {
  return recentSecurityEvents.length;
}
