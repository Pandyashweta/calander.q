import type express from 'express';
import { IS_PRODUCTION, isAllowedOrigin } from './config.ts';
import { logSecurityEvent } from './auditLogger.ts';

/**
 * Builds a Content-Security-Policy header tuned for Calander.Q:
 * - Supports Google Fonts, Firebase Auth / Google Calendar OAuth, Open-Meteo / Google Weather assets,
 *   PWA service workers, and iframe preview compatibility.
 * - Avoids unsafe-eval and restricts object/base/form targets strictly.
 */
export function buildCspHeader(): string {
  const scriptSrc = IS_PRODUCTION
    ? [
        "'self'",
        'https://apis.google.com',
        'https://accounts.google.com',
        'https://www.google.com',
        'https://www.gstatic.com',
      ]
    : [
        "'self'",
        "'unsafe-inline'",
        'https://apis.google.com',
        'https://accounts.google.com',
        'https://www.google.com',
        'https://www.gstatic.com',
      ];

  const connectSrc = [
    "'self'",
    'https://www.googleapis.com',
    'https://identitytoolkit.googleapis.com',
    'https://securetoken.googleapis.com',
    'https://firebaseinstallations.googleapis.com',
    'https://accounts.google.com',
    'https://apis.google.com',
    'https://www.google.com',
    'https://fonts.googleapis.com',
    'https://fonts.gstatic.com',
  ];

  if (!IS_PRODUCTION) {
    connectSrc.push('ws:', 'wss:', 'http://localhost:*', 'http://127.0.0.1:*');
  }

  const directives = [
    "default-src 'self'",
    `script-src ${scriptSrc.join(' ')}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob: https://*.googleusercontent.com https://lh3.googleusercontent.com https://maps.gstatic.com https://weather.googleapis.com",
    "media-src 'self' blob:",
    `connect-src ${connectSrc.join(' ')}`,
    "frame-src 'self' https://accounts.google.com https://*.firebaseapp.com https://*.google.com",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ];

  if (IS_PRODUCTION) {
    directives.push('upgrade-insecure-requests');
  }

  return directives.join('; ');
}

/**
 * Enforces HTTPS in production when served behind a TLS-terminating proxy
 * (exempting local loopback health checks).
 */
export function httpsEnforcementMiddleware(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): void {
  if (!IS_PRODUCTION) {
    next();
    return;
  }

  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host || '';
  const cleanHost = host.split(',')[0].trim();
  const isLocal =
    cleanHost.startsWith('localhost') ||
    cleanHost.startsWith('127.0.0.1') ||
    cleanHost.startsWith('[::1]');

  const forwardedProto = ((req.headers['x-forwarded-proto'] as string) || '')
    .split(',')[0]
    .trim()
    .toLowerCase();

  if (!isLocal && forwardedProto === 'http' && cleanHost && /^[a-zA-Z0-9.-]+(:\d+)?$/.test(cleanHost)) {
    res.redirect(301, `https://${cleanHost}${req.originalUrl}`);
    return;
  }

  next();
}

/**
 * Applies comprehensive HTTP security headers to all responses.
 * Note: Intentionally sets Cross-Origin-Opener-Policy to `same-origin-allow-popups`
 * so Google OAuth popups continue working smoothly, and avoids `X-Frame-Options: DENY`
 * when running inside embedded preview iframes.
 */
export function securityHeadersMiddleware(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): void {
  res.removeHeader('X-Powered-By');

  res.setHeader('Content-Security-Policy', buildCspHeader());
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader(
    'Permissions-Policy',
    'camera=(), microphone=(), payment=(), usb=(), bluetooth=(), magnetometer=(), gyroscope=(), accelerometer=(), geolocation=(self)'
  );
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  res.setHeader('X-DNS-Prefetch-Control', 'off');

  const forwardedProto = ((req.headers['x-forwarded-proto'] as string) || '').toLowerCase();
  if (IS_PRODUCTION || req.secure || forwardedProto === 'https') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  // Prevent caching of sensitive API responses
  if (
    req.path.startsWith('/api/auth/') ||
    req.path.startsWith('/api/sync/') ||
    req.path.startsWith('/api/email/') ||
    req.path.startsWith('/api/waitlist')
  ) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
  }

  next();
}

/**
 * Strict CORS middleware for /api/* routes.
 * Never uses wildcard `*` on authenticated or mutating endpoints.
 */
export function apiCorsMiddleware(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): void {
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host;

  if (origin) {
    if (!isAllowedOrigin(origin, host)) {
      logSecurityEvent('warn', 'CORS_BLOCKED', `Blocked cross-origin request from ${origin}`, req);
      res.status(403).json({ error: { message: 'Origin not allowed.' } });
      return;
    }
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type, Authorization, X-Requested-With'
    );
    res.setHeader('Access-Control-Max-Age', '600');
  }

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  next();
}
