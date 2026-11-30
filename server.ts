import { spawn, ChildProcess } from 'child_process';
import crypto from 'crypto';
import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import * as authService from './server/authService.ts';
import {
  ALLOWED_DOWNLOAD_FILENAMES,
  DOWNLOAD_CONTENT_TYPES,
  IS_PRODUCTION,
  REQUEST_LIMITS,
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
} from './server/security/config.ts';
import {
  apiCorsMiddleware,
  httpsEnforcementMiddleware,
  securityHeadersMiddleware,
} from './server/security/headers.ts';
import { rateLimiters } from './server/security/rateLimiter.ts';
import {
  csrfProtectionMiddleware,
  isValidEmail,
  parseCookie,
  parseCoordinates,
  resolveConfinedFile,
  sanitizePublicHttpUrl,
  stripDangerousKeys,
  validatePasswordStrength,
  validateSyncedEventsPayload,
  validateSyncedPreferencesPayload,
  verifyFirebaseIdToken,
} from './server/security/validation.ts';
import { logSecurityEvent } from './server/security/auditLogger.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const PYTHON_PORT = Number(process.env.PYTHON_PORT) || 5001;
const GMP_ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';

let pythonProc: ChildProcess | null = null;

function startPythonBackend() {
  const scriptPath = path.resolve(__dirname, 'server', 'python_backend.py');
  if (!fs.existsSync(scriptPath)) {
    console.warn('Python backend script not found:', scriptPath);
    return;
  }
  const cmd = process.platform === 'win32' ? 'python' : 'python3';
  pythonProc = spawn(cmd, [scriptPath], {
    env: { ...process.env, PYTHON_PORT: String(PYTHON_PORT) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  pythonProc.stdout?.on('data', (chunk) => {
    const line = chunk.toString().trim();
    if (line) console.log(`[python] ${line}`);
  });
  pythonProc.stderr?.on('data', (chunk) => {
    const line = chunk.toString().trim();
    if (line && !line.includes('WARNING: This is a development server')) {
      console.error(`[python] ${line}`);
    }
  });
  pythonProc.on('error', (err) => {
    console.warn('Failed to start Python backend:', err.message);
  });
}

function stopPythonBackend() {
  if (pythonProc && !pythonProc.killed) {
    pythonProc.kill();
    pythonProc = null;
  }
}

process.on('exit', stopPythonBackend);
process.on('SIGINT', () => {
  stopPythonBackend();
  process.exit(0);
});
process.on('SIGTERM', () => {
  stopPythonBackend();
  process.exit(0);
});

function getMapsApiKey(): string | undefined {
  return (
    process.env.GOOGLE_MAPS_API_KEY ||
    process.env.VITE_GOOGLE_MAPS_API_KEY ||
    undefined
  );
}

function isQuotaError(status: number, payload: unknown): boolean {
  if (status === 429) return true;
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    const err = obj.error as Record<string, unknown> | undefined;
    if (err?.status === 'RESOURCE_EXHAUSTED') return true;
    if (obj.status === 'OVER_QUERY_LIMIT' || obj.status === 'OVER_DAILY_LIMIT') {
      return true;
    }
  }
  return false;
}

function isHttpsRequest(req: express.Request): boolean {
  if (req.secure) return true;
  const proto = ((req.headers['x-forwarded-proto'] as string) || '').split(',')[0].trim().toLowerCase();
  return proto === 'https' || IS_PRODUCTION;
}

function setSessionCookie(req: express.Request, res: express.Response, token: string): void {
  const maxAgeSec = Math.floor(SESSION_TTL_MS / 1000);
  const secure = isHttpsRequest(req);
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    `Max-Age=${maxAgeSec}`,
    'HttpOnly',
  ];
  if (secure) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req: express.Request, res: express.Response): void {
  const secure = isHttpsRequest(req);
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'Max-Age=0',
    'HttpOnly',
  ];
  if (secure) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);

  // Core transport and header hardening
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(httpsEnforcementMiddleware);
  app.use(securityHeadersMiddleware);

  // Strict CORS, CSRF defense, and baseline rate limiting on all API routes
  app.use('/api', apiCorsMiddleware);
  app.use('/api', csrfProtectionMiddleware);
  app.use('/api', rateLimiters.apiGeneral);

  // Per-endpoint JSON payload size caps
  const authJsonParser = express.json({ limit: REQUEST_LIMITS.authJsonBytes });
  const emailJsonParser = express.json({ limit: REQUEST_LIMITS.emailJsonBytes });
  const waitlistJsonParser = express.json({ limit: REQUEST_LIMITS.waitlistJsonBytes });
  const syncJsonParser = express.json({ limit: REQUEST_LIMITS.syncJsonBytes });
  const defaultJsonParser = express.json({ limit: REQUEST_LIMITS.defaultJsonBytes });

  // Helper to extract session token from Authorization header or HttpOnly cookie
  const extractSessionToken = (req: express.Request): string | null => {
    const authHeader = req.headers.authorization;
    if (typeof authHeader === 'string' && /^Bearer\s+/i.test(authHeader)) {
      const token = authHeader.replace(/^Bearer\s+/i, '').trim();
      if (token) return token;
    }
    return parseCookie(req.headers.cookie, SESSION_COOKIE_NAME);
  };

  const getSessionUser = (req: express.Request): authService.StoredUser | null => {
    const token = extractSessionToken(req);
    if (!token) return null;
    return authService.getUserByToken(token);
  };

  // ==================== AUTHENTICATION & ACCOUNT ENDPOINTS ====================
  app.post('/api/auth/signup', rateLimiters.authStrict, authJsonParser, (req, res) => {
    try {
      const body = stripDangerousKeys((req.body || {}) as Record<string, unknown>);
      const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
      const email = body.email;
      const password = body.password;

      if (!isValidEmail(email)) {
        res.status(400).json({ error: { message: 'Valid email address is required.' } });
        return;
      }
      const passwordErr = validatePasswordStrength(password);
      if (passwordErr) {
        res.status(400).json({ error: { message: passwordErr } });
        return;
      }

      const result = authService.signUp(name, email, password as string);
      setSessionCookie(req, res, result.token);
      logSecurityEvent('info', 'AUTH_SUCCESS', 'New account registered', req);
      res.json(result);
    } catch (err: any) {
      logSecurityEvent('warn', 'AUTH_FAILURE', err?.message || 'Signup failed', req);
      res.status(400).json({ error: { message: err?.message || 'Failed to sign up.' } });
    }
  });

  app.post('/api/auth/login', rateLimiters.authStrict, authJsonParser, (req, res) => {
    try {
      const body = stripDangerousKeys((req.body || {}) as Record<string, unknown>);
      const email = body.email;
      const password = body.password;

      if (!isValidEmail(email) || typeof password !== 'string' || !password || password.length > 128) {
        res.status(400).json({ error: { message: 'Valid email and password are required.' } });
        return;
      }

      const result = authService.signIn(email, password);
      setSessionCookie(req, res, result.token);
      logSecurityEvent('info', 'AUTH_SUCCESS', 'Password sign-in succeeded', req);
      res.json(result);
    } catch (err: any) {
      const msg = err?.message || 'Invalid credentials.';
      const isLockout = msg.toLowerCase().includes('locked');
      logSecurityEvent('warn', isLockout ? 'AUTH_LOCKOUT' : 'AUTH_FAILURE', msg, req);
      res.status(isLockout ? 429 : 401).json({ error: { message: msg } });
    }
  });

  app.post('/api/auth/oauth', rateLimiters.authStrict, authJsonParser, async (req, res) => {
    try {
      const body = stripDangerousKeys((req.body || {}) as Record<string, unknown>);
      const provider = body.provider;
      const idToken = typeof body.idToken === 'string' ? body.idToken.trim() : '';

      if (provider !== 'google' && provider !== 'apple') {
        res.status(400).json({ error: { message: 'Supported provider (google or apple) is required.' } });
        return;
      }

      if (!idToken) {
        logSecurityEvent('warn', 'OAUTH_REJECTED', 'Rejected OAuth request without verified identity token', req);
        res.status(401).json({
          error: { message: 'Verified identity token is required for OAuth sign-in.' },
        });
        return;
      }

      // Cryptographically verify Firebase ID token (RS256 against Google public X.509 certs)
      const verified = await verifyFirebaseIdToken(idToken);
      if (!verified.emailVerified) {
        logSecurityEvent('warn', 'OAUTH_REJECTED', 'Rejected OAuth sign-in with unverified email claim', req);
        res.status(403).json({ error: { message: 'OAuth provider email must be verified.' } });
        return;
      }

      const result = authService.oauthSignIn(
        verified.email,
        verified.name || (typeof body.name === 'string' ? body.name.trim().slice(0, 120) : ''),
        provider,
        verified.picture
      );
      setSessionCookie(req, res, result.token);
      logSecurityEvent('info', 'AUTH_SUCCESS', `Verified ${provider} OAuth sign-in succeeded`, req);
      res.json(result);
    } catch (err: any) {
      logSecurityEvent('warn', 'OAUTH_REJECTED', err?.message || 'Invalid OAuth token', req);
      res.status(401).json({ error: { message: 'OAuth verification failed. Please sign in again.' } });
    }
  });

  app.get('/api/auth/me', (req, res) => {
    const user = getSessionUser(req);
    if (!user) {
      res.json({ authenticated: false, user: null });
      return;
    }
    res.json({ authenticated: true, user });
  });

  app.post('/api/auth/logout', (req, res) => {
    const token = extractSessionToken(req);
    if (token) {
      authService.logout(token);
    }
    clearSessionCookie(req, res);
    res.json({ success: true });
  });

  app.post('/api/auth/verify-email', rateLimiters.authStrict, authJsonParser, (req, res) => {
    try {
      const body = stripDangerousKeys((req.body || {}) as Record<string, unknown>);
      const email = body.email;
      const code = body.code;
      if (!isValidEmail(email) || typeof code !== 'string' || !/^\d{6}$/.test(code.trim())) {
        res.status(400).json({ error: { message: 'Valid email and 6-digit verification code are required.' } });
        return;
      }
      authService.verifyEmail(email, code);
      res.json({ success: true, message: 'Email verified successfully.' });
    } catch (err: any) {
      logSecurityEvent('warn', 'AUTH_FAILURE', 'Email verification failed', req);
      res.status(400).json({ error: { message: err?.message || 'Verification failed.' } });
    }
  });

  app.post('/api/auth/forgot-password', rateLimiters.emailSensitive, authJsonParser, (req, res) => {
    try {
      const body = stripDangerousKeys((req.body || {}) as Record<string, unknown>);
      const email = body.email;
      if (!isValidEmail(email)) {
        res.status(400).json({ error: { message: 'Valid email address is required.' } });
        return;
      }
      authService.forgotPassword(email);
      // Always return a fixed, non-enumerating response; never return any reset token
      res.json({
        success: true,
        message: 'If an account exists for that email, password reset instructions have been dispatched.',
      });
    } catch {
      res.status(400).json({ error: { message: 'Failed to request password reset.' } });
    }
  });

  app.post('/api/auth/reset-password', rateLimiters.authStrict, authJsonParser, (req, res) => {
    try {
      const body = stripDangerousKeys((req.body || {}) as Record<string, unknown>);
      const token = body.token;
      const newPassword = body.newPassword;
      const passwordErr = validatePasswordStrength(newPassword);
      if (typeof token !== 'string' || !token.trim() || passwordErr) {
        res.status(400).json({
          error: { message: passwordErr || 'Valid reset token and new password are required.' },
        });
        return;
      }
      authService.resetPassword(token, newPassword as string);
      clearSessionCookie(req, res);
      res.json({ success: true, message: 'Password has been reset successfully.' });
    } catch (err: any) {
      logSecurityEvent('warn', 'AUTH_FAILURE', 'Password reset attempt failed', req);
      res.status(400).json({ error: { message: err?.message || 'Password reset failed.' } });
    }
  });

  app.post('/api/auth/profile', rateLimiters.authStrict, authJsonParser, (req, res) => {
    const user = getSessionUser(req);
    if (!user) {
      res.status(401).json({ error: { message: 'Unauthenticated.' } });
      return;
    }
    try {
      const body = stripDangerousKeys((req.body || {}) as Record<string, unknown>);
      const updated = authService.updateProfile(user.id, {
        name: typeof body.name === 'string' ? body.name : undefined,
        timezone: typeof body.timezone === 'string' ? body.timezone : undefined,
        primaryCalendarId:
          typeof body.primaryCalendarId === 'string' ? body.primaryCalendarId : undefined,
        avatar: typeof body.avatar === 'string' ? body.avatar : undefined,
      });
      res.json({ user: updated });
    } catch (err: any) {
      res.status(400).json({ error: { message: err?.message || 'Profile update failed.' } });
    }
  });

  app.delete('/api/auth/account', rateLimiters.authStrict, (req, res) => {
    const user = getSessionUser(req);
    if (!user) {
      res.status(401).json({ error: { message: 'Unauthenticated.' } });
      return;
    }
    authService.deleteAccount(user.id);
    clearSessionCookie(req, res);
    res.json({ success: true, message: 'Account permanently deleted.' });
  });

  // ==================== TRANSACTIONAL EMAIL & OUTBOX ====================
  app.get('/api/email/outbox', (req, res) => {
    const user = getSessionUser(req);
    if (!user) {
      res.status(401).json({ error: { message: 'Unauthenticated.' } });
      return;
    }
    const emails = authService.getEmailsForUser(user.email);
    res.json({ emails });
  });

  app.post('/api/email/send', rateLimiters.emailSensitive, emailJsonParser, (req, res) => {
    const user = getSessionUser(req);
    if (!user) {
      res.status(401).json({ error: { message: 'Unauthenticated.' } });
      return;
    }
    try {
      const body = stripDangerousKeys((req.body || {}) as Record<string, unknown>);
      const to = typeof body.to === 'string' ? body.to.trim().toLowerCase() : user.email;
      const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
      const content = typeof body.body === 'string' ? body.body.trim() : '';
      const allowedTypes = new Set(['reminder', 'invitation']);
      const emailType =
        typeof body.type === 'string' && allowedTypes.has(body.type)
          ? (body.type as 'reminder' | 'invitation')
          : 'reminder';

      // Prevent relay/spam abuse: authenticated users may only dispatch reminders to their own verified account address
      if (!isValidEmail(to) || to !== user.email.toLowerCase()) {
        res.status(403).json({
          error: { message: 'Emails can only be dispatched to your own account address.' },
        });
        return;
      }
      if (!subject || subject.length > 200 || !content || content.length > 4000) {
        res.status(400).json({
          error: { message: 'Valid subject (max 200 chars) and body (max 4000 chars) are required.' },
        });
        return;
      }

      const sent = authService.sendTransactionalEmail({
        to: user.email,
        subject,
        body: content,
        type: emailType,
      });
      res.json({ success: true, email: sent });
    } catch {
      res.status(500).json({ error: { message: 'Failed to dispatch email.' } });
    }
  });

  // ==================== USER DATA & PREFERENCE SYNC ====================
  app.get('/api/sync/events', (req, res) => {
    const user = getSessionUser(req);
    if (!user) {
      res.status(401).json({ error: { message: 'Unauthenticated.' } });
      return;
    }
    const events = authService.getUserEvents(user.id);
    res.json({ events });
  });

  app.post('/api/sync/events', rateLimiters.syncWrite, syncJsonParser, (req, res) => {
    const user = getSessionUser(req);
    if (!user) {
      res.status(401).json({ error: { message: 'Unauthenticated.' } });
      return;
    }
    const validation = validateSyncedEventsPayload(req.body?.events);
    if (validation.ok === false) {
      res.status(400).json({ error: { message: validation.message } });
      return;
    }
    authService.saveUserEvents(user.id, validation.events);
    res.json({ success: true });
  });

  app.get('/api/sync/preferences', (req, res) => {
    const user = getSessionUser(req);
    if (!user) {
      res.status(401).json({ error: { message: 'Unauthenticated.' } });
      return;
    }
    const prefs = authService.getUserPreferences(user.id);
    res.json({ preferences: prefs });
  });

  app.post('/api/sync/preferences', rateLimiters.syncWrite, syncJsonParser, (req, res) => {
    const user = getSessionUser(req);
    if (!user) {
      res.status(401).json({ error: { message: 'Unauthenticated.' } });
      return;
    }
    const validation = validateSyncedPreferencesPayload(req.body?.preferences);
    if (validation.ok === false) {
      res.status(400).json({ error: { message: validation.message } });
      return;
    }
    authService.saveUserPreferences(user.id, validation.preferences);
    res.json({ success: true });
  });

  function degreesToCardinal(deg?: number): string {
    if (typeof deg !== 'number' || !Number.isFinite(deg)) return 'N';
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return dirs[Math.round(deg / 45) % 8];
  }

  function mapWmoWeather(code: number) {
    if (code === 0) return { text: 'Clear Sky', type: 'CLEAR', icon: null };
    if (code <= 3) {
      return {
        text: code === 1 ? 'Mainly Clear' : code === 2 ? 'Partly Cloudy' : 'Overcast',
        type: code === 3 ? 'CLOUDY' : 'PARTLY_CLOUDY',
        icon: null,
      };
    }
    if (code === 45 || code === 48) return { text: 'Foggy', type: 'FOG', icon: null };
    if (code >= 51 && code <= 57) return { text: 'Drizzle', type: 'LIGHT_RAIN', icon: null };
    if (code >= 61 && code <= 67) return { text: 'Rain', type: 'RAIN', icon: null };
    if (code >= 71 && code <= 77) return { text: 'Snow', type: 'SNOW', icon: null };
    if (code >= 80 && code <= 82) return { text: 'Rain Showers', type: 'RAIN_SHOWERS', icon: null };
    if (code >= 95) return { text: 'Thunderstorm', type: 'THUNDERSTORM', icon: null };
    return { text: 'Clear', type: 'CLEAR', icon: null };
  }

  const FALLBACK_CITY_DICT: Record<string, { lat: number; lng: number; name: string }> = {
    ahmedabad: { lat: 23.0225, lng: 72.5714, name: 'Ahmedabad, Gujarat, India' },
    mumbai: { lat: 19.076, lng: 72.8777, name: 'Mumbai, Maharashtra, India' },
    delhi: { lat: 28.6139, lng: 77.209, name: 'New Delhi, India' },
    'new delhi': { lat: 28.6139, lng: 77.209, name: 'New Delhi, India' },
    bengaluru: { lat: 12.9716, lng: 77.5946, name: 'Bengaluru, Karnataka, India' },
    bangalore: { lat: 12.9716, lng: 77.5946, name: 'Bengaluru, Karnataka, India' },
    kolkata: { lat: 22.5726, lng: 88.3639, name: 'Kolkata, West Bengal, India' },
    chennai: { lat: 13.0827, lng: 80.2707, name: 'Chennai, Tamil Nadu, India' },
    hyderabad: { lat: 17.385, lng: 78.4867, name: 'Hyderabad, Telangana, India' },
    surat: { lat: 21.1702, lng: 72.8311, name: 'Surat, Gujarat, India' },
    pune: { lat: 18.5204, lng: 73.8567, name: 'Pune, Maharashtra, India' },
    'new york': { lat: 40.7128, lng: -74.006, name: 'New York, NY, USA' },
    'los angeles': { lat: 34.0522, lng: -118.2437, name: 'Los Angeles, CA, USA' },
    'san francisco': { lat: 37.7749, lng: -122.4194, name: 'San Francisco, CA, USA' },
    chicago: { lat: 41.8781, lng: -87.6298, name: 'Chicago, IL, USA' },
    seattle: { lat: 47.6062, lng: -122.3321, name: 'Seattle, WA, USA' },
    denver: { lat: 39.7392, lng: -104.9903, name: 'Denver, CO, USA' },
    miami: { lat: 25.7617, lng: -80.1918, name: 'Miami, FL, USA' },
    toronto: { lat: 43.6532, lng: -79.3832, name: 'Toronto, Canada' },
    vancouver: { lat: 49.2827, lng: -123.1207, name: 'Vancouver, Canada' },
    london: { lat: 51.5074, lng: -0.1278, name: 'London, United Kingdom' },
    paris: { lat: 48.8566, lng: 2.3522, name: 'Paris, France' },
    berlin: { lat: 52.52, lng: 13.405, name: 'Berlin, Germany' },
    amsterdam: { lat: 52.3676, lng: 4.9041, name: 'Amsterdam, Netherlands' },
    madrid: { lat: 40.4168, lng: -3.7038, name: 'Madrid, Spain' },
    rome: { lat: 41.9028, lng: 12.4964, name: 'Rome, Italy' },
    zurich: { lat: 47.3769, lng: 8.5417, name: 'Zurich, Switzerland' },
    dubai: { lat: 25.2048, lng: 55.2708, name: 'Dubai, UAE' },
    singapore: { lat: 1.3521, lng: 103.8198, name: 'Singapore' },
    tokyo: { lat: 35.6762, lng: 139.6503, name: 'Tokyo, Japan' },
    seoul: { lat: 37.5665, lng: 126.978, name: 'Seoul, South Korea' },
    'hong kong': { lat: 22.3193, lng: 114.1694, name: 'Hong Kong' },
    sydney: { lat: -33.8688, lng: 151.2093, name: 'Sydney, Australia' },
    melbourne: { lat: -37.8136, lng: 144.9631, name: 'Melbourne, Australia' },
    auckland: { lat: -36.8485, lng: 174.7633, name: 'Auckland, New Zealand' },
  };

  async function geocodeWithOpenMeteo(
    address: string,
    coords: { lat: number; lng: number } | null
  ) {
    if (address) {
      const candidates = [address, address.split(',')[0].trim()].filter(
        (v, i, arr) => Boolean(v) && arr.indexOf(v) === i
      );
      for (const candidate of candidates) {
        try {
          const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(candidate)}&count=3&language=en&format=json`;
          const gRes = await fetch(geoUrl, { signal: AbortSignal.timeout(5000) });
          if (gRes.ok) {
            const gData = (await gRes.json().catch(() => ({}))) as any;
            if (gData?.results?.length > 0) {
              const lowerAddr = address.toLowerCase();
              const item =
                gData.results.find((r: any) =>
                  [r.country, r.admin1, r.country_code]
                    .filter(Boolean)
                    .some((part: string) => lowerAddr.includes(part.toLowerCase()))
                ) || gData.results[0];
              return {
                name: item.name,
                formattedAddress: [item.name, item.admin1, item.country].filter(Boolean).join(', '),
                lat: item.latitude,
                lng: item.longitude,
              };
            }
          }
        } catch {
          // try next candidate
        }
      }

      const cityKey = address.split(',')[0].trim().toLowerCase();
      const matched =
        FALLBACK_CITY_DICT[address.toLowerCase()] || FALLBACK_CITY_DICT[cityKey];
      if (matched) {
        return {
          name: matched.name.split(',')[0],
          formattedAddress: matched.name,
          lat: matched.lat,
          lng: matched.lng,
        };
      }
      return null;
    }

    if (coords) {
      const { lat, lng } = coords;
      try {
        const revRes = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(String(lat))}&longitude=${encodeURIComponent(String(lng))}&localityLanguage=en`,
          { signal: AbortSignal.timeout(5000) }
        );
        if (revRes.ok) {
          const revData = (await revRes.json().catch(() => ({}))) as any;
          const city = revData.city || revData.locality || revData.principalSubdivision;
          if (city) {
            const addrParts = [city, revData.principalSubdivision, revData.countryName]
              .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
              .filter((v, idx, arr) => arr.findIndex((x) => x.toLowerCase() === v.toLowerCase()) === idx);
            return {
              name: city,
              formattedAddress: addrParts.join(', '),
              lat,
              lng,
            };
          }
        }
      } catch {
        // try Nominatim fallback
      }
      try {
        const nomRes = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(String(lat))}&lon=${encodeURIComponent(String(lng))}&accept-language=en`,
          {
            headers: { 'User-Agent': 'Calander.Q/1.0 (weather-location)' },
            signal: AbortSignal.timeout(5000),
          }
        );
        if (nomRes.ok) {
          const nomData = (await nomRes.json().catch(() => ({}))) as any;
          const addr = nomData?.address || {};
          const city =
            addr.city || addr.town || addr.village || addr.suburb || addr.county || addr.state;
          if (city) {
            const addrParts = [city, addr.state, addr.country]
              .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
              .filter((v, idx, arr) => arr.findIndex((x) => x.toLowerCase() === v.toLowerCase()) === idx);
            return {
              name: city,
              formattedAddress: addrParts.join(', '),
              lat,
              lng,
            };
          }
        }
      } catch {
        // fallback below
      }
      return {
        name: 'Current Location',
        formattedAddress: `${lat.toFixed(2)}°, ${lng.toFixed(2)}°`,
        lat,
        lng,
      };
    }

    return null;
  }

  async function fetchWeatherFromOpenMeteo(
    lat: number,
    lng: number,
    units: 'METRIC' | 'IMPERIAL',
    days: number
  ) {
    const isImp = units === 'IMPERIAL';
    const tempParam = isImp ? '&temperature_unit=fahrenheit&wind_speed_unit=mph' : '';
    const omUrl = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(String(lat))}&longitude=${encodeURIComponent(String(lng))}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max,uv_index_max&timezone=auto&forecast_days=${Math.max(5, days)}${tempParam}`;
    const omRes = await fetch(omUrl, { signal: AbortSignal.timeout(6000) });
    if (!omRes.ok) return null;

    const omData = (await omRes.json().catch(() => ({}))) as any;
    const wCode = omData.current?.weather_code ?? 0;
    const cond = mapWmoWeather(wCode);

    const formatClock = (iso?: string) => {
      if (!iso) return null;
      const parts = iso.split('T');
      if (parts.length < 2) return iso;
      const [hStr, mStr] = parts[1].split(':');
      const h = Number(hStr);
      const m = Number(mStr);
      if (!Number.isFinite(h) || !Number.isFinite(m)) return iso;
      const suffix = h >= 12 ? 'PM' : 'AM';
      const h12 = h % 12 || 12;
      return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
    };

    const forecastDays = (omData.daily?.time || []).slice(0, days).map((timeStr: string, idx: number) => {
      const [y, m, d] = timeStr.split('-').map(Number);
      const dayCode = omData.daily?.weather_code?.[idx] ?? 0;
      const dayCond = mapWmoWeather(dayCode);
      return {
        displayDate: { year: y, month: m, day: d },
        daytimeForecast: {
          weatherCondition: {
            description: { text: dayCond.text },
            type: dayCond.type,
            iconBaseUri: dayCond.icon,
          },
          relativeHumidity: omData.current?.relative_humidity_2m ?? 50,
          uvIndex: Math.round(omData.daily?.uv_index_max?.[idx] ?? 5),
          precipitation: { probability: { percent: omData.daily?.precipitation_probability_max?.[idx] ?? 0 } },
        },
        maxTemperature: { degrees: Math.round(omData.daily?.temperature_2m_max?.[idx] ?? (isImp ? 80 : 27)) },
        minTemperature: { degrees: Math.round(omData.daily?.temperature_2m_min?.[idx] ?? (isImp ? 62 : 17)) },
        sunEvents: {
          sunriseTime: formatClock(omData.daily?.sunrise?.[idx]) || '6:30 AM',
          sunsetTime: formatClock(omData.daily?.sunset?.[idx]) || '6:30 PM',
        },
      };
    });

    const todayHigh = omData.daily?.temperature_2m_max?.[0];
    const todayLow = omData.daily?.temperature_2m_min?.[0];
    const todayUv = omData.daily?.uv_index_max?.[0];
    const todayPrecip = omData.daily?.precipitation_probability_max?.[0];

    return {
      current: {
        temperature: { degrees: Math.round(omData.current?.temperature_2m ?? (isImp ? 72 : 22)), unit: isImp ? 'FAHRENHEIT' : 'CELSIUS' },
        feelsLikeTemperature: { degrees: Math.round(omData.current?.apparent_temperature ?? omData.current?.temperature_2m ?? (isImp ? 72 : 22)) },
        weatherCondition: {
          description: { text: cond.text },
          type: cond.type,
          iconBaseUri: cond.icon,
        },
        isDaytime: omData.current?.is_day !== 0,
        relativeHumidity: omData.current?.relative_humidity_2m ?? 48,
        uvIndex: typeof todayUv === 'number' ? Math.round(todayUv) : null,
        cloudCover: omData.current?.cloud_cover ?? null,
        precipitation: {
          probability: {
            percent: typeof todayPrecip === 'number' ? todayPrecip : (omData.current?.precipitation ?? 0) > 0 ? 60 : 0,
          },
        },
        wind: {
          speed: {
            value: Math.round(omData.current?.wind_speed_10m ?? 10),
            unit: isImp ? 'MILES_PER_HOUR' : 'KILOMETERS_PER_HOUR',
          },
          direction: { cardinal: degreesToCardinal(omData.current?.wind_direction_10m) },
        },
        currentConditionsHistory: {
          maxTemperature: { degrees: typeof todayHigh === 'number' ? Math.round(todayHigh) : null },
          minTemperature: { degrees: typeof todayLow === 'number' ? Math.round(todayLow) : null },
        },
        timeZone: { id: omData.timezone || null },
      },
      forecast: {
        forecastDays,
      },
      fetchedAt: Date.now(),
    };
  }

  /**
   * Server-side proxy for Geocoding (Google Maps Platform with seamless Open-Meteo fallback).
   */
  app.get('/api/geocode', rateLimiters.externalProxy, async (req, res) => {
    const address = typeof req.query.address === 'string' ? req.query.address.trim() : '';
    const latRaw = typeof req.query.lat === 'string' ? req.query.lat.trim() : '';
    const lngRaw = typeof req.query.lng === 'string' ? req.query.lng.trim() : '';

    if (!address && !(latRaw && lngRaw)) {
      res.status(400).json({ error: { message: 'Provide either address or lat and lng parameters.' } });
      return;
    }

    if (address.length > 160) {
      res.status(400).json({ error: { message: 'Location query is too long.' } });
      return;
    }

    let coords: { lat: number; lng: number } | null = null;
    if (!address) {
      coords = parseCoordinates(latRaw, lngRaw);
      if (!coords) {
        res.status(400).json({ error: { message: 'Invalid latitude or longitude.' } });
        return;
      }
    }

    const apiKey = getMapsApiKey();
    if (apiKey && apiKey !== 'MY_GOOGLE_MAPS_API_KEY') {
      const url = new URL('https://maps.googleapis.com/maps/api/geocode/json');
      url.searchParams.set('key', apiKey);
      url.searchParams.set('language', 'en');
      if (address) {
        url.searchParams.set('address', address);
      } else if (coords) {
        url.searchParams.set('latlng', `${coords.lat},${coords.lng}`);
        url.searchParams.set('result_type', 'locality|administrative_area_level_1');
      }

      try {
        const upstream = await fetch(url.toString(), {
          method: 'GET',
          headers: { 'X-Goog-Maps-Solution-ID': GMP_ATTRIBUTION_ID },
          signal: AbortSignal.timeout(5000),
        });
        const data = (await upstream.json().catch(() => ({}))) as Record<string, unknown>;

        if (isQuotaError(upstream.status, data)) {
          res.status(429).json({
            error: { status: 'RESOURCE_EXHAUSTED', message: 'Location service quota exceeded.' },
          });
          return;
        }

        const statusStr = typeof data.status === 'string' ? data.status : '';
        const results = Array.isArray(data.results) ? data.results : [];
        if (upstream.ok && statusStr === 'OK' && results.length > 0) {
          const first = results[0] as Record<string, unknown>;
          const geometry = first?.geometry as Record<string, unknown> | undefined;
          const loc = geometry?.location as Record<string, unknown> | undefined;
          const lat = typeof loc?.lat === 'number' ? loc.lat : undefined;
          const lng = typeof loc?.lng === 'number' ? loc.lng : undefined;
          if (lat !== undefined && lng !== undefined) {
            const components = Array.isArray(first?.address_components)
              ? (first.address_components as Array<{ long_name?: string; types?: string[] }>)
              : [];
            const locality = components.find((c) => c.types?.includes('locality'))?.long_name;
            const admin1 = components.find((c) => c.types?.includes('administrative_area_level_1'))?.long_name;
            const country = components.find((c) => c.types?.includes('country'))?.long_name;
            const formattedAddress =
              typeof first?.formatted_address === 'string'
                ? first.formatted_address
                : [locality, country].filter(Boolean).join(', ');
            const shortName = locality || admin1 || formattedAddress.split(',')[0] || address;
            res.json({ name: shortName, formattedAddress, lat, lng });
            return;
          }
        }
      } catch {
        logSecurityEvent('warn', 'UPSTREAM_ERROR', 'Google Geocode failed, falling back to Open-Meteo', req);
      }
    }

    const fallback = await geocodeWithOpenMeteo(address, coords);
    if (fallback) {
      res.json(fallback);
      return;
    }

    res.status(404).json({
      error: { status: 'ZERO_RESULTS', message: 'Location not found. Try a city name like London or New York.' },
    });
  });

  /**
   * Live location autocomplete endpoint (/api/geocode/suggest?q=...).
   */
  app.get('/api/geocode/suggest', rateLimiters.externalProxy, async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (!q || q.length > 100) {
      res.json({ results: [] });
      return;
    }

    const results: Array<{
      name: string;
      admin1: string;
      country: string;
      formattedAddress: string;
      lat: number;
      lng: number;
    }> = [];
    const seen = new Set<string>();

    const pushUnique = (item: {
      name: string;
      admin1: string;
      country: string;
      lat: number;
      lng: number;
    }) => {
      const parts = [item.name, item.admin1, item.country]
        .filter((v) => Boolean(v && v.trim()))
        .filter((v, idx, arr) => arr.findIndex((x) => x.toLowerCase() === v.toLowerCase()) === idx);
      const formattedAddress = parts.join(', ');
      const key = `${item.name.toLowerCase()}|${item.admin1.toLowerCase()}|${item.country.toLowerCase()}`;
      if (seen.has(key)) return;
      seen.add(key);
      results.push({
        name: item.name,
        admin1: item.admin1,
        country: item.country,
        formattedAddress,
        lat: item.lat,
        lng: item.lng,
      });
    };

    try {
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=en&format=json`;
      const gRes = await fetch(geoUrl, { signal: AbortSignal.timeout(4500) });
      if (gRes.ok) {
        const gData = (await gRes.json().catch(() => ({}))) as any;
        if (Array.isArray(gData?.results)) {
          for (const r of gData.results) {
            if (typeof r?.name !== 'string' || typeof r?.latitude !== 'number' || typeof r?.longitude !== 'number') {
              continue;
            }
            pushUnique({
              name: r.name,
              admin1: typeof r.admin1 === 'string' ? r.admin1 : '',
              country: typeof r.country === 'string' ? r.country : '',
              lat: r.latitude,
              lng: r.longitude,
            });
            if (results.length >= 6) break;
          }
        }
      }
    } catch {
      // fall through to local dictionary matches
    }

    if (results.length < 6) {
      const lower = q.toLowerCase();
      for (const entry of Object.values(FALLBACK_CITY_DICT)) {
        if (entry.name.toLowerCase().includes(lower)) {
          const parts = entry.name.split(',').map((s) => s.trim());
          pushUnique({
            name: parts[0] || entry.name,
            admin1: parts.length >= 3 ? parts[1] : '',
            country: parts[parts.length - 1] || '',
            lat: entry.lat,
            lng: entry.lng,
          });
          if (results.length >= 6) break;
        }
      }
    }

    res.json({ results });
  });

  /**
   * Automatic IP-based approximate location fallback when browser GPS is blocked (e.g. embedded preview iframe).
   */
  app.get('/api/locate', rateLimiters.externalProxy, async (req, res) => {
    const rawForwarded =
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0].trim()
        : '') ||
      req.ip ||
      '';
    const cleanIp = rawForwarded.replace(/^::ffff:/, '').trim();
    const isPrivateIp =
      !cleanIp ||
      cleanIp === '::1' ||
      cleanIp.startsWith('127.') ||
      cleanIp.startsWith('10.') ||
      cleanIp.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(cleanIp) ||
      cleanIp.startsWith('fc') ||
      cleanIp.startsWith('fd') ||
      cleanIp.startsWith('fe80');

    const ipQuery = !isPrivateIp && /^[0-9a-fA-F.:]+$/.test(cleanIp) ? encodeURIComponent(cleanIp) : '';

    const providers = [
      async () => {
        const url = ipQuery
          ? `https://ipwho.is/${ipQuery}`
          : 'https://ipwho.is/';
        const r = await fetch(url, { signal: AbortSignal.timeout(4500) });
        if (!r.ok) return null;
        const d = (await r.json().catch(() => ({}))) as any;
        if (d?.success === false || typeof d?.latitude !== 'number' || typeof d?.longitude !== 'number') {
          return null;
        }
        const city = typeof d.city === 'string' && d.city.trim() ? d.city.trim() : d.region || '';
        if (!city) return null;
        const parts = [city, d.region, d.country]
          .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
          .filter((v, idx, arr) => arr.findIndex((x) => x.toLowerCase() === v.toLowerCase()) === idx);
        return {
          name: city,
          formattedAddress: parts.join(', '),
          lat: d.latitude,
          lng: d.longitude,
        };
      },
      async () => {
        const url = ipQuery
          ? `https://get.geojs.io/v1/ip/geo/${ipQuery}.json`
          : 'https://get.geojs.io/v1/ip/geo.json';
        const r = await fetch(url, { signal: AbortSignal.timeout(4500) });
        if (!r.ok) return null;
        const d = (await r.json().catch(() => ({}))) as any;
        const lat = Number(d?.latitude);
        const lng = Number(d?.longitude);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
        const city = typeof d.city === 'string' && d.city.trim() ? d.city.trim() : d.region || '';
        if (!city) return null;
        const parts = [city, d.region, d.country]
          .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
          .filter((v, idx, arr) => arr.findIndex((x) => x.toLowerCase() === v.toLowerCase()) === idx);
        return {
          name: city,
          formattedAddress: parts.join(', '),
          lat,
          lng,
        };
      },
    ];

    for (const provider of providers) {
      try {
        const found = await provider();
        if (found) {
          res.json(found);
          return;
        }
      } catch {
        // try next provider
      }
    }

    res.status(404).json({ error: { message: 'Unable to detect approximate location automatically.' } });
  });

  interface NormalizedWeatherAlert {
    id: string;
    event: string;
    headline: string;
    severity: 'Extreme' | 'Severe' | 'Moderate' | 'Minor' | 'Unknown';
    urgency: string | null;
    certainty: string | null;
    description: string;
    instruction: string | null;
    areaDesc: string | null;
    effective: string | null;
    expires: string | null;
    senderName: string | null;
    sourceUrl: string | null;
  }

  function normalizeSeverity(raw?: string): NormalizedWeatherAlert['severity'] {
    const val = (raw || '').toUpperCase();
    if (val.includes('EXTREME')) return 'Extreme';
    if (val.includes('SEVERE')) return 'Severe';
    if (val.includes('MODERATE')) return 'Moderate';
    if (val.includes('MINOR')) return 'Minor';
    return 'Unknown';
  }

  async function fetchSevereWeatherAlerts(
    lat: number,
    lng: number,
    apiKey?: string
  ): Promise<NormalizedWeatherAlert[]> {
    const alerts: NormalizedWeatherAlert[] = [];

    if (apiKey && apiKey !== 'MY_GOOGLE_MAPS_API_KEY') {
      try {
        const alertUrl = new URL('https://weather.googleapis.com/v1/publicAlerts:lookup');
        alertUrl.searchParams.set('key', apiKey);
        alertUrl.searchParams.set('location.latitude', String(lat));
        alertUrl.searchParams.set('location.longitude', String(lng));
        alertUrl.searchParams.set('languageCode', 'en');
        const aResp = await fetch(alertUrl.toString(), {
          method: 'GET',
          headers: { 'X-Goog-Maps-Solution-ID': GMP_ATTRIBUTION_ID },
          signal: AbortSignal.timeout(4500),
        });
        if (aResp.ok) {
          const aData = (await aResp.json().catch(() => ({}))) as any;
          const list = Array.isArray(aData?.weatherAlerts) ? aData.weatherAlerts : [];
          for (const item of list) {
            const eventTitle =
              item?.alertTitle?.text ||
              item?.eventType ||
              'Severe Weather Alert';
            const headline =
              item?.headline?.text ||
              item?.alertTitle?.text ||
              eventTitle;
            const description =
              item?.description?.text ||
              item?.instruction?.text ||
              'Active weather advisory issued for this area.';
            alerts.push({
              id: String(item?.alertId || `gmp-${alerts.length}-${Date.now()}`),
              event: String(eventTitle).slice(0, 200),
              headline: String(headline).slice(0, 300),
              severity: normalizeSeverity(item?.severity),
              urgency: item?.urgency ? String(item.urgency).slice(0, 60) : null,
              certainty: item?.certainty ? String(item.certainty).slice(0, 60) : null,
              description: String(description).slice(0, 2500),
              instruction: item?.instruction?.text ? String(item.instruction.text).slice(0, 1000) : null,
              areaDesc: item?.areaName ? String(item.areaName).slice(0, 300) : null,
              effective: item?.startTime || null,
              expires: item?.expirationTime || null,
              senderName: String(item?.dataSource?.publisher || item?.senderName || 'Official Weather Authority').slice(0, 160),
              sourceUrl: sanitizePublicHttpUrl(item?.dataSource?.authorityUri, true),
            });
          }
        }
      } catch {
        // Optional region-dependent endpoint
      }
    }

    const inUsBounds = lat >= 17 && lat <= 72 && lng >= -180 && lng <= -64;
    if (alerts.length === 0 && inUsBounds) {
      try {
        const nwsUrl = `https://api.weather.gov/alerts/active?point=${lat.toFixed(4)},${lng.toFixed(4)}`;
        const nwsResp = await fetch(nwsUrl, {
          method: 'GET',
          headers: {
            Accept: 'application/geo+json',
            'User-Agent': 'Calander.Q/1.0 (weather-alerts)',
          },
          signal: AbortSignal.timeout(4500),
        });
        if (nwsResp.ok) {
          const nwsData = (await nwsResp.json().catch(() => ({}))) as any;
          const features = Array.isArray(nwsData?.features) ? nwsData.features : [];
          for (const feat of features.slice(0, 5)) {
            const props = feat?.properties;
            if (!props) continue;
            alerts.push({
              id: String(props.id || feat.id || `nws-${alerts.length}`),
              event: String(props.event || 'Weather Advisory').slice(0, 200),
              headline: String(props.headline || props.event || 'Active Weather Alert').slice(0, 300),
              severity: normalizeSeverity(props.severity),
              urgency: props.urgency ? String(props.urgency).slice(0, 60) : null,
              certainty: props.certainty ? String(props.certainty).slice(0, 60) : null,
              description: String(props.description || '').trim().slice(0, 2500),
              instruction: props.instruction ? String(props.instruction).trim().slice(0, 1000) : null,
              areaDesc: props.areaDesc ? String(props.areaDesc).slice(0, 300) : null,
              effective: props.effective || props.onset || null,
              expires: props.expires || props.ends || null,
              senderName: String(props.senderName || 'National Weather Service').slice(0, 160),
              sourceUrl: sanitizePublicHttpUrl(props['@id'] || 'https://www.weather.gov', true),
            });
          }
        }
      } catch {
        // Ignore network/region errors gracefully
      }
    }

    return alerts;
  }

  /**
   * Server-side proxy for Weather (Google Maps Weather API with reliable Open-Meteo fallback + Severe Alerts).
   */
  app.get('/api/weather', rateLimiters.externalProxy, async (req, res) => {
    const coords = parseCoordinates(req.query.lat, req.query.lng);
    if (!coords) {
      res.status(400).json({ error: { message: 'Invalid latitude or longitude.' } });
      return;
    }
    const { lat, lng } = coords;

    const units: 'METRIC' | 'IMPERIAL' = req.query.units === 'IMPERIAL' ? 'IMPERIAL' : 'METRIC';
    const rawDays = Number(req.query.days ?? 5);
    const days = Number.isFinite(rawDays)
      ? Math.max(1, Math.min(10, Math.round(rawDays)))
      : 5;

    const apiKey = getMapsApiKey();
    const alertsPromise = fetchSevereWeatherAlerts(lat, lng, apiKey);

    if (apiKey && apiKey !== 'MY_GOOGLE_MAPS_API_KEY') {
      const currentUrl = new URL('https://weather.googleapis.com/v1/currentConditions:lookup');
      currentUrl.searchParams.set('key', apiKey);
      currentUrl.searchParams.set('location.latitude', String(lat));
      currentUrl.searchParams.set('location.longitude', String(lng));
      currentUrl.searchParams.set('unitsSystem', units);

      const forecastUrl = new URL('https://weather.googleapis.com/v1/forecast/days:lookup');
      forecastUrl.searchParams.set('key', apiKey);
      forecastUrl.searchParams.set('location.latitude', String(lat));
      forecastUrl.searchParams.set('location.longitude', String(lng));
      forecastUrl.searchParams.set('days', String(days));
      forecastUrl.searchParams.set('pageSize', String(Math.min(days, 5)));
      forecastUrl.searchParams.set('unitsSystem', units);

      const headers = { 'X-Goog-Maps-Solution-ID': GMP_ATTRIBUTION_ID };
      try {
        const [currentResp, forecastResp] = await Promise.all([
          fetch(currentUrl.toString(), { method: 'GET', headers, signal: AbortSignal.timeout(5500) }),
          fetch(forecastUrl.toString(), { method: 'GET', headers, signal: AbortSignal.timeout(5500) }),
        ]);

        const [currentData, forecastData] = await Promise.all([
          currentResp.json().catch(() => ({})),
          forecastResp.json().catch(() => ({})),
        ]);

        if (
          isQuotaError(currentResp.status, currentData) ||
          isQuotaError(forecastResp.status, forecastData)
        ) {
          res.status(429).json({
            error: { status: 'RESOURCE_EXHAUSTED', message: 'Weather service quota exceeded.' },
          });
          return;
        }

        if (currentResp.ok) {
          const alerts = await alertsPromise;
          res.json({
            current: currentData,
            forecast: forecastResp.ok ? forecastData : { forecastDays: [] },
            alerts,
            fetchedAt: Date.now(),
          });
          return;
        }
      } catch {
        logSecurityEvent('warn', 'UPSTREAM_ERROR', 'Google Weather API failed, falling back to Open-Meteo', req);
      }
    }

    try {
      const [omPayload, alerts] = await Promise.all([
        fetchWeatherFromOpenMeteo(lat, lng, units, days),
        alertsPromise,
      ]);
      if (omPayload) {
        res.json({ ...omPayload, alerts });
        return;
      }
    } catch {
      logSecurityEvent('warn', 'UPSTREAM_ERROR', 'Open-Meteo weather fetch error', req);
    }

    res.status(503).json({
      error: { message: 'Weather forecast temporarily unavailable. Please try refreshing.' },
    });
  });

  // Landing page waitlist sign-up endpoint
  app.post('/api/waitlist', rateLimiters.waitlist, waitlistJsonParser, (req, res) => {
    try {
      const body = stripDangerousKeys((req.body || {}) as Record<string, unknown>);
      const rawEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      if (!isValidEmail(rawEmail)) {
        res.status(400).json({ error: { message: 'Please enter a valid email address.' } });
        return;
      }

      const dataDir = path.resolve(__dirname, '.data');
      const waitlistFile = path.join(dataDir, 'waitlist.json');
      fs.mkdirSync(dataDir, { recursive: true, mode: 0o700 });

      let entries: Array<{ email: string; joinedAt: string }> = [];
      if (fs.existsSync(waitlistFile)) {
        try {
          const parsed = JSON.parse(fs.readFileSync(waitlistFile, 'utf8'));
          if (Array.isArray(parsed)) entries = parsed;
        } catch {
          entries = [];
        }
      }

      const alreadyJoined = entries.some((entry) => entry.email === rawEmail);
      if (!alreadyJoined && entries.length < REQUEST_LIMITS.maxWaitlistEntries) {
        entries.push({ email: rawEmail, joinedAt: new Date().toISOString() });
        const tmpFile = `${waitlistFile}.${crypto.randomBytes(6).toString('hex')}.tmp`;
        fs.writeFileSync(tmpFile, JSON.stringify(entries, null, 2), { encoding: 'utf8', mode: 0o600 });
        fs.renameSync(tmpFile, waitlistFile);
      }

      res.json({
        success: true,
        email: rawEmail,
      });
    } catch {
      logSecurityEvent('error', 'SERVER_ERROR', 'Waitlist signup persistence error', req);
      res.status(500).json({ error: { message: 'Unable to save waitlist signup right now.' } });
    }
  });

  // Compiled Desktop Installer Downloads (strict allowlist + path confinement + rate limit)
  const releaseDir = path.resolve(__dirname, 'release');
  const WINDOWS_INSTALLER_FILENAME = 'calander-q-setup-windows-amd64.exe';
  const NSIS_MAGIC = Buffer.from([
    0xef, 0xbe, 0xad, 0xde, 0x4e, 0x75, 0x6c, 0x6c, 0x73, 0x6f, 0x66, 0x74, 0x49, 0x6e, 0x73, 0x74,
  ]);

  let cachedInstallerMeta: {
    cacheKey: string;
    sizeBytes: number;
    sha256: string;
    valid: boolean;
  } | null = null;

  const inspectWindowsInstaller = async (
    filePath: string
  ): Promise<{ sizeBytes: number; sha256: string } | null> => {
    let stat: fs.Stats;
    try {
      stat = await fs.promises.stat(filePath);
    } catch {
      return null;
    }
    if (!stat.isFile() || stat.size < 1024 * 1024) return null;

    const cacheKey = `${stat.size}:${Math.floor(stat.mtimeMs)}`;
    if (cachedInstallerMeta && cachedInstallerMeta.cacheKey === cacheKey) {
      return cachedInstallerMeta.valid
        ? { sizeBytes: cachedInstallerMeta.sizeBytes, sha256: cachedInstallerMeta.sha256 }
        : null;
    }

    // Verify PE + NSIS archive total length matches file size on disk so half-written builds are never served
    let handle: fs.promises.FileHandle | null = null;
    try {
      handle = await fs.promises.open(filePath, 'r');
      const headerLen = Math.min(262144, stat.size);
      const headerBuf = Buffer.allocUnsafe(headerLen);
      const { bytesRead } = await handle.read(headerBuf, 0, headerLen, 0);
      const headerSlice = headerBuf.subarray(0, bytesRead);
      if (headerSlice.length < 64 || headerSlice[0] !== 0x4d || headerSlice[1] !== 0x5a) {
        return null;
      }
      const magicIdx = headerSlice.indexOf(NSIS_MAGIC);
      if (magicIdx >= 4 && magicIdx + 24 <= headerSlice.length) {
        const archiveSize = headerSlice.readUInt32LE(magicIdx + 20);
        const expectedTotal = magicIdx - 4 + archiveSize;
        if (expectedTotal !== stat.size) {
          return null;
        }
      }
    } catch {
      return null;
    } finally {
      if (handle) {
        await handle.close().catch(() => {});
      }
    }

    // Compute SHA-256 for end-to-end client integrity verification
    const sha256 = await new Promise<string>((resolve, reject) => {
      const hash = crypto.createHash('sha256');
      const stream = fs.createReadStream(filePath);
      stream.on('data', (chunk) => hash.update(chunk));
      stream.on('end', () => resolve(hash.digest('hex')));
      stream.on('error', reject);
    });

    cachedInstallerMeta = {
      cacheKey,
      sizeBytes: stat.size,
      sha256,
      valid: true,
    };
    return { sizeBytes: stat.size, sha256 };
  };

  const findFirstAvailablePackage = async (candidates: string[]) => {
    for (const filename of candidates) {
      const filePath = resolveConfinedFile(releaseDir, filename);
      if (filePath && fs.existsSync(filePath)) {
        const meta = await inspectWindowsInstaller(filePath);
        if (!meta) continue;
        return {
          filename,
          url: `/downloads/${filename}`,
          chunkUrl: '/api/downloads/chunk?target=windows',
          sizeBytes: meta.sizeBytes,
          sha256: meta.sha256,
          ext: path.extname(filename).toLowerCase(),
        };
      }
    }
    return null;
  };

  app.get('/api/downloads/available', rateLimiters.downloads, async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      windows: await findFirstAvailablePackage([WINDOWS_INSTALLER_FILENAME]),
      macos: null,
      linux: null,
    });
  });

  /**
   * Reliable binary chunk endpoint (no .exe extension in URL path, no Content-Range on 200 OK,
   * exact pre-read Buffer delivery so proxies never truncate or intercept the stream).
   */
  app.get('/api/downloads/chunk', rateLimiters.downloads, async (req, res) => {
    const target = typeof req.query.target === 'string' ? req.query.target : '';
    if (target !== 'windows') {
      res.status(404).json({ error: { message: 'Installer package not found.' } });
      return;
    }

    const confinedPath = resolveConfinedFile(releaseDir, WINDOWS_INSTALLER_FILENAME);
    if (!confinedPath || !fs.existsSync(confinedPath)) {
      res.status(404).json({ error: { message: 'Windows installer is currently unavailable.' } });
      return;
    }

    const meta = await inspectWindowsInstaller(confinedPath);
    if (!meta) {
      res.status(503).json({ error: { message: 'Windows installer is finishing build. Retry shortly.' } });
      return;
    }

    const totalSize = meta.sizeBytes;
    const expectedTotal = req.query.expectedTotal ? Number(req.query.expectedTotal) : null;
    if (expectedTotal !== null && expectedTotal !== totalSize) {
      res.status(409).json({ error: { message: 'Installer updated. Restarting download.' } });
      return;
    }

    const MAX_CHUNK_BYTES = 8 * 1024 * 1024;
    const start = Number(req.query.start);
    const end = Math.min(Number(req.query.end), totalSize - 1);
    if (
      !Number.isInteger(start) ||
      !Number.isInteger(end) ||
      start < 0 ||
      end < start ||
      start >= totalSize ||
      end - start + 1 > MAX_CHUNK_BYTES
    ) {
      res.status(416).json({ error: { message: 'Invalid byte range requested.' } });
      return;
    }

    const chunkLength = end - start + 1;
    let handle: fs.promises.FileHandle | null = null;
    try {
      handle = await fs.promises.open(confinedPath, 'r');
      const buffer = Buffer.allocUnsafe(chunkLength);
      let offset = 0;
      while (offset < chunkLength) {
        const { bytesRead } = await handle.read(buffer, offset, chunkLength - offset, start + offset);
        if (bytesRead <= 0) break;
        offset += bytesRead;
      }
      if (offset !== chunkLength) {
        res.status(500).json({ error: { message: 'Could not read complete installer chunk.' } });
        return;
      }
      res.status(200);
      res.setHeader('Content-Type', 'application/octet-stream');
      res.setHeader('Content-Length', String(chunkLength));
      res.setHeader('X-Chunk-Start', String(start));
      res.setHeader('X-Chunk-End', String(end));
      res.setHeader('X-Total-Size', String(totalSize));
      res.setHeader('X-File-Sha256', meta.sha256);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'no-store, no-transform');
      res.end(buffer);
    } catch {
      if (!res.headersSent) {
        res.status(500).json({ error: { message: 'Failed to stream installer chunk.' } });
      }
    } finally {
      if (handle) {
        await handle.close().catch(() => {});
      }
    }
  });

  app.get('/downloads/:filename', rateLimiters.downloads, (req, res) => {
    const requested = req.params.filename || '';
    if (!ALLOWED_DOWNLOAD_FILENAMES.has(requested)) {
      logSecurityEvent('warn', 'FILE_ACCESS_DENIED', `Rejected unauthorized download request: ${requested.slice(0, 64)}`, req);
      res.status(404).type('text/plain').send('File not found.');
      return;
    }

    const confinedPath = resolveConfinedFile(releaseDir, requested);
    if (!confinedPath || !fs.existsSync(confinedPath)) {
      res.status(404).type('text/plain').send('Installer is currently unavailable.');
      return;
    }

    const stat = fs.statSync(confinedPath);
    const totalSize = stat.size;
    const ext = path.extname(requested).toLowerCase();
    const contentType = DOWNLOAD_CONTENT_TYPES[ext] || 'application/octet-stream';
    const MAX_CHUNK_BYTES = 8 * 1024 * 1024;

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('X-Total-Size', String(totalSize));

    const startParam = req.query.start;
    const endParam = req.query.end;
    if (typeof startParam === 'string' && typeof endParam === 'string') {
      const start = Number(startParam);
      const end = Math.min(Number(endParam), totalSize - 1);
      if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        start < 0 ||
        end < start ||
        start >= totalSize ||
        end - start + 1 > MAX_CHUNK_BYTES
      ) {
        res.status(416).json({ error: { message: 'Invalid byte range requested.' } });
        return;
      }

      const chunkLength = end - start + 1;
      res.status(200);
      res.setHeader('Content-Type', 'application/octet-stream');
      res.setHeader('Content-Length', String(chunkLength));
      res.setHeader('Cache-Control', 'no-store, no-transform');
      fs.createReadStream(confinedPath, { start, end }).pipe(res);
      return;
    }

    const rangeHeader = req.headers.range;
    if (rangeHeader && rangeHeader.startsWith('bytes=')) {
      const parts = rangeHeader.replace(/^bytes=/, '').split('-');
      const start = Number(parts[0]);
      const requestedEnd = parts[1] ? Number(parts[1]) : Math.min(start + MAX_CHUNK_BYTES - 1, totalSize - 1);
      const end = Math.min(requestedEnd, totalSize - 1, start + MAX_CHUNK_BYTES - 1);
      if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        start < 0 ||
        end < start ||
        start >= totalSize
      ) {
        res.status(416).setHeader('Content-Range', `bytes */${totalSize}`).end();
        return;
      }

      const chunkLength = end - start + 1;
      res.status(206);
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Length', String(chunkLength));
      res.setHeader('Content-Range', `bytes ${start}-${end}/${totalSize}`);
      res.setHeader('Content-Disposition', `attachment; filename="${requested}"`);
      fs.createReadStream(confinedPath, { start, end }).pipe(res);
      return;
    }

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${requested}"`);
    res.sendFile(confinedPath);
  });

  // ==================== PYTHON BACKEND HEALTH PROXY ====================
  startPythonBackend();

  app.get('/api/python/health', defaultJsonParser, async (req, res) => {
    try {
      const targetUrl = `http://127.0.0.1:${PYTHON_PORT}/api/python/health`;
      const upstream = await fetch(targetUrl, {
        method: 'GET',
        signal: AbortSignal.timeout(4000),
      });
      const text = await upstream.text();
      res.status(upstream.status);
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.send(text);
    } catch {
      res.status(503).json({ error: { message: 'Internal service is starting up. Please retry shortly.' } });
    }
  });

  // Reject any unknown /api/* route cleanly with JSON 404 (prevents SPA HTML leakage on API paths)
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: { message: 'API endpoint not found.' } });
  });

  // Malformed JSON / oversized payload / unhandled error middleware (never expose stack traces)
  app.use(
    (
      err: any,
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (!err) {
        next();
        return;
      }
      if (err.type === 'entity.too.large' || err.status === 413) {
        logSecurityEvent('warn', 'INVALID_INPUT', 'Rejected oversized request body', req);
        res.status(413).json({ error: { message: 'Request payload is too large.' } });
        return;
      }
      if (err instanceof SyntaxError && 'body' in err) {
        logSecurityEvent('warn', 'INVALID_INPUT', 'Rejected malformed JSON payload', req);
        res.status(400).json({ error: { message: 'Malformed JSON request body.' } });
        return;
      }
      logSecurityEvent('error', 'SERVER_ERROR', err?.message || 'Unhandled server error', req);
      res.status(500).json({ error: { message: 'An unexpected server error occurred.' } });
    }
  );

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : true,
        ws: {
          server: httpServer,
        },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir, { dotfiles: 'ignore' }));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Calander.Q server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
