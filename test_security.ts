import fs from 'fs';
import os from 'os';
import path from 'path';
import { createBackupSnapshot, verifyAndTestRestore } from './scripts/backup-data.ts';
import { sanitizeExternalUrl, sanitizeLauncherOrigin } from './src/utils/security.ts';
import { buildIcs, parseIcsEvents } from './src/utils/icsExport.ts';
import { stripDangerousKeys, sanitizePublicHttpUrl } from './server/security/validation.ts';

const BASE_URL = process.env.TEST_BASE_URL || 'http://127.0.0.1:3000';

let passed = 0;
let failed = 0;

function assert(condition: boolean, label: string, detail?: string) {
  if (condition) {
    console.log(`  ✓ PASS: ${label}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${label}${detail ? ` — ${detail}` : ''}`);
    failed++;
  }
}

async function runSecurityTests() {
  console.log('=== CALANDER.Q SECURITY HARDENING VERIFICATION SUITE ===\n');

  // ------------------------------------------------------------------
  // 1. SECURITY HEADERS & PUBLIC ROUTES
  // ------------------------------------------------------------------
  console.log('[1] Testing Security Headers & Public Routes...');
  const routesToCheck = [
    '/',
    '/tools',
    '/tools/date-calculator',
    '/tools/date-converter',
    '/tools/moon-phase',
    '/tools/holiday-finder',
  ];

  for (const route of routesToCheck) {
    const res = await fetch(`${BASE_URL}${route}`);
    assert(res.status === 200, `Public route ${route} returns HTTP 200`, `got ${res.status}`);
    if (route === '/') {
      assert(!res.headers.get('x-powered-by'), 'X-Powered-By header is stripped');
      assert(
        res.headers.get('x-content-type-options') === 'nosniff',
        'X-Content-Type-Options: nosniff is set'
      );
      assert(
        Boolean(res.headers.get('content-security-policy')),
        'Content-Security-Policy header is set'
      );
      assert(
        res.headers.get('referrer-policy') === 'strict-origin-when-cross-origin',
        'Referrer-Policy header is set'
      );
      assert(
        Boolean(res.headers.get('permissions-policy')),
        'Permissions-Policy header is set'
      );
      assert(
        res.headers.get('cross-origin-opener-policy') === 'same-origin-allow-popups',
        'Cross-Origin-Opener-Policy header is set'
      );
      assert(
        res.headers.get('cross-origin-resource-policy') === 'same-origin',
        'Cross-Origin-Resource-Policy header is set'
      );
    }
  }

  // ------------------------------------------------------------------
  // 2. CORS & CSRF PROTECTION
  // ------------------------------------------------------------------
  console.log('\n[2] Testing CORS & CSRF Protection...');
  const evilCorsRes = await fetch(`${BASE_URL}/api/weather?lat=40.71&lng=-74.00`, {
    headers: { Origin: 'https://evil-attacker.example' },
  });
  assert(
    evilCorsRes.status === 403,
    'Disallowed cross-origin API request is blocked with HTTP 403',
    `got ${evilCorsRes.status}`
  );

  const evilCsrfRes = await fetch(`${BASE_URL}/api/waitlist`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'https://evil-attacker.example',
    },
    body: JSON.stringify({ email: 'csrf@example.com' }),
  });
  assert(
    evilCsrfRes.status === 403,
    'Cross-site state-changing POST with untrusted Origin is blocked (403)',
    `got ${evilCsrfRes.status}`
  );

  // ------------------------------------------------------------------
  // 3. AUTHENTICATION, OAUTH VERIFICATION & AUTHORIZATION
  // ------------------------------------------------------------------
  console.log('\n[3] Testing Authentication, OAuth Verification & Authorization...');

  // Unauthenticated OAuth spoof attempt MUST fail (previously allowed account takeover!)
  const spoofOauthRes = await fetch(`${BASE_URL}/api/auth/oauth`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'CalanderQ' },
    body: JSON.stringify({
      email: 'victim@example.com',
      name: 'Spoofed Victim',
      provider: 'google',
    }),
  });
  assert(
    spoofOauthRes.status === 401,
    'Spoofed OAuth sign-in without verified Firebase ID token is rejected (401)',
    `got ${spoofOauthRes.status}`
  );

  // Fake JWT OAuth attempt MUST fail signature check
  const fakeJwtRes = await fetch(`${BASE_URL}/api/auth/oauth`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'CalanderQ' },
    body: JSON.stringify({
      provider: 'google',
      idToken: 'eyJhbGciOiJSUzI1NiIsImtpZCI6ImZha2UifQ.eyJlbWFpbCI6InZpY3RpbUBleGFtcGxlLmNvbSJ9.ZmFrZQ',
    }),
  });
  assert(
    fakeJwtRes.status === 401,
    'Forged JWT sent to /api/auth/oauth is rejected (401)',
    `got ${fakeJwtRes.status}`
  );

  // Unauthenticated email send MUST fail (previously open relay!)
  const unauthEmailRes = await fetch(`${BASE_URL}/api/email/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'CalanderQ' },
    body: JSON.stringify({ to: 'victim@example.com', subject: 'Spam', body: 'Spam body' }),
  });
  assert(
    unauthEmailRes.status === 401,
    'Unauthenticated /api/email/send is rejected (401)',
    `got ${unauthEmailRes.status}`
  );

  // Unauthenticated sync reads MUST return 401
  const unauthSyncEvents = await fetch(`${BASE_URL}/api/sync/events`);
  assert(
    unauthSyncEvents.status === 401,
    'Unauthenticated GET /api/sync/events is rejected (401)',
    `got ${unauthSyncEvents.status}`
  );

  const unauthSyncPrefs = await fetch(`${BASE_URL}/api/sync/preferences`);
  assert(
    unauthSyncPrefs.status === 401,
    'Unauthenticated GET /api/sync/preferences is rejected (401)',
    `got ${unauthSyncPrefs.status}`
  );

  // Signup -> Verify HttpOnly cookie + no-store Cache-Control -> Forgot password DOES NOT leak token -> Delete account
  const testEmail = `sec_test_${Date.now()}@example.com`;
  const testPass = 'StrongTestPass!2026';

  const signupRes = await fetch(`${BASE_URL}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'CalanderQ' },
    body: JSON.stringify({ name: 'Sec Tester', email: testEmail, password: testPass }),
  });
  const signupData = (await signupRes.json()) as any;
  assert(signupRes.status === 200 && Boolean(signupData.token), 'Valid user signup succeeds');
  const setCookie = signupRes.headers.get('set-cookie') || '';
  assert(setCookie.includes('HttpOnly'), 'Session cookie sets HttpOnly attribute');
  assert(
    (signupRes.headers.get('cache-control') || '').includes('no-store'),
    'Auth responses set Cache-Control: no-store'
  );

  // Password reset MUST NOT return raw token in HTTP response!
  const forgotRes = await fetch(`${BASE_URL}/api/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'CalanderQ' },
    body: JSON.stringify({ email: testEmail }),
  });
  const forgotData = (await forgotRes.json()) as any;
  assert(
    forgotRes.status === 200 &&
      typeof forgotData.message === 'string' &&
      forgotData.message.includes('If an account exists') &&
      !/^[a-f0-9]{16,}$/i.test(forgotData.message.trim()),
    'POST /api/auth/forgot-password returns generic message and never leaks reset token'
  );

  // Authenticated email send to another user's email MUST fail (403)
  const crossEmailRes = await fetch(`${BASE_URL}/api/email/send`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${signupData.token}`,
      'X-Requested-With': 'CalanderQ',
    },
    body: JSON.stringify({ to: 'other@example.com', subject: 'Hi', body: 'Test' }),
  });
  assert(
    crossEmailRes.status === 403,
    'Authenticated user cannot relay email to another user address (403)',
    `got ${crossEmailRes.status}`
  );

  // Profile avatar XSS scheme MUST be rejected (400)
  const xssAvatarRes = await fetch(`${BASE_URL}/api/auth/profile`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${signupData.token}`,
      'X-Requested-With': 'CalanderQ',
    },
    body: JSON.stringify({ avatar: 'javascript:alert(1)' }),
  });
  assert(
    xssAvatarRes.status === 400,
    'Malicious javascript: avatar URL rejected by server (400)',
    `got ${xssAvatarRes.status}`
  );

  // Cleanup test account
  const deleteRes = await fetch(`${BASE_URL}/api/auth/account`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${signupData.token}`,
      'X-Requested-With': 'CalanderQ',
    },
  });
  assert(deleteRes.status === 200, 'Test account deleted cleanly');

  // ------------------------------------------------------------------
  // 4. INPUT VALIDATION, PAYLOAD LIMITS & ERROR SANITIZATION
  // ------------------------------------------------------------------
  console.log('\n[4] Testing Input Validation, Payload Limits & Error Handling...');

  const badCoordGeocode = await fetch(`${BASE_URL}/api/geocode?lat=notanumber&lng=999`);
  assert(
    badCoordGeocode.status === 400,
    'Invalid coordinates on /api/geocode rejected (400)',
    `got ${badCoordGeocode.status}`
  );

  const badCoordWeather = await fetch(`${BASE_URL}/api/weather?lat=120&lng=-200`);
  assert(
    badCoordWeather.status === 400,
    'Out-of-range coordinates on /api/weather rejected (400)',
    `got ${badCoordWeather.status}`
  );

  const malformedJsonRes = await fetch(`${BASE_URL}/api/waitlist`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'CalanderQ' },
    body: '{invalid-json',
  });
  const malformedText = await malformedJsonRes.text();
  assert(
    malformedJsonRes.status === 400 && !malformedText.includes('SyntaxError') && !malformedText.includes('node_modules'),
    'Malformed JSON returns clean 400 without leaking stack traces'
  );

  const oversizedRes = await fetch(`${BASE_URL}/api/waitlist`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'CalanderQ' },
    body: JSON.stringify({ email: 'a@example.com', padding: 'x'.repeat(20_000) }),
  });
  assert(
    oversizedRes.status === 413,
    'Oversized payload on /api/waitlist rejected with HTTP 413',
    `got ${oversizedRes.status}`
  );

  // Prototype pollution strip test
  const polluted = JSON.parse('{"__proto__":{"polluted":true},"safe":"ok"}');
  const cleaned = stripDangerousKeys(polluted) as Record<string, unknown>;
  assert(
    cleaned.safe === 'ok' && !Object.prototype.hasOwnProperty.call(cleaned, '__proto__'),
    'stripDangerousKeys strips __proto__ / constructor / prototype keys'
  );

  // SSRF / URL sanitization checks
  assert(
    sanitizePublicHttpUrl('http://169.254.169.254/latest/meta-data/', true) === null,
    'SSRF guard blocks AWS/GCP cloud metadata IP (169.254.169.254)'
  );
  assert(
    sanitizePublicHttpUrl('http://127.0.0.1:5001/internal', true) === null,
    'SSRF guard blocks loopback 127.0.0.1'
  );
  assert(
    sanitizeExternalUrl('javascript:alert(document.cookie)') === null,
    'Client URL sanitizer blocks javascript: XSS URLs'
  );
  assert(
    sanitizeLauncherOrigin('https://calander.q"; calc.exe #') === 'https://calander.q',
    'Desktop launcher origin sanitizer blocks shell command injection characters'
  );

  // ICS CRLF injection protection
  const icsOut = buildIcs(
    [
      {
        id: '1\r\nSUMMARY:Injected',
        title: 'Safe Meeting',
        calendarId: 'personal',
        startDate: '2026-05-01',
        endDate: '2026-05-01',
        startMinutes: 600,
        endMinutes: 660,
        allDay: false,
      },
    ],
    [],
    { scope: 'all', timezone: 'UTC\r\nX-INJECTED:1' }
  );
  assert(
    !icsOut.includes('\r\nX-INJECTED:1') && !icsOut.includes('\r\nSUMMARY:Injected'),
    'RFC 5545 ICS builder strips CRLF injection in UID and TZID'
  );
  const parsedIcs = parseIcsEvents(icsOut);
  assert(parsedIcs.length === 1 && parsedIcs[0].title === 'Safe Meeting', 'Sanitized ICS round-trips cleanly');

  // ------------------------------------------------------------------
  // 5. FILE & DOWNLOAD SECURITY
  // ------------------------------------------------------------------
  console.log('\n[5] Testing File & Download Security...');

  const traversalRes = await fetch(`${BASE_URL}/downloads/..%2f..%2fserver.ts`);
  assert(
    traversalRes.status === 404,
    'Path traversal probe on /downloads/ rejected (404)',
    `got ${traversalRes.status}`
  );

  const disallowedExtRes = await fetch(`${BASE_URL}/downloads/package.json`);
  assert(
    disallowedExtRes.status === 404,
    'Non-allowlisted filename on /downloads/ rejected (404)',
    `got ${disallowedExtRes.status}`
  );

  const missingExeRes = await fetch(`${BASE_URL}/downloads/calander-q-setup-windows-amd64.exe`);
  const missingExeBody = await missingExeRes.text();
  assert(
    !missingExeBody.includes('desktop:build'),
    'Download 404 response does not leak internal build commands'
  );

  const pythonTraversalRes = await fetch(`${BASE_URL}/api/python/..%2f..%2fetc/passwd`);
  assert(
    pythonTraversalRes.status === 404,
    'Unknown / traversal route under /api/python/* rejected cleanly (404)',
    `got ${pythonTraversalRes.status}`
  );

  // ------------------------------------------------------------------
  // 6. API RATE LIMITING
  // ------------------------------------------------------------------
  console.log('\n[6] Testing API Rate Limiting...');
  let rateLimited = false;
  let retryAfterHeader: string | null = null;
  for (let i = 0; i < 14; i++) {
    const r = await fetch(`${BASE_URL}/api/waitlist`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'CalanderQ',
        'X-Forwarded-For': '198.51.100.77',
      },
      body: JSON.stringify({ email: `rate_${i}@example.com` }),
    });
    if (r.status === 429) {
      rateLimited = true;
      retryAfterHeader = r.headers.get('retry-after');
      break;
    }
  }
  assert(
    rateLimited && Boolean(retryAfterHeader),
    'Rate limiter triggers HTTP 429 with Retry-After header under burst traffic'
  );

  // ------------------------------------------------------------------
  // 7. BACKUP & RESTORATION INTEGRITY TEST
  // ------------------------------------------------------------------
  console.log('\n[7] Testing Backup & Restoration Integrity...');
  const tmpBackupDir = fs.mkdtempSync(path.join(os.tmpdir(), 'calander-q-backup-test-'));
  const tmpRestoreDir = fs.mkdtempSync(path.join(os.tmpdir(), 'calander-q-restore-test-'));
  try {
    const snap = createBackupSnapshot(tmpBackupDir);
    assert(fs.existsSync(snap.backupPath) && snap.checksum.length === 64, 'Backup snapshot created with SHA-256 checksum');
    const restored = verifyAndTestRestore(snap.backupPath, tmpRestoreDir);
    assert(restored.ok && restored.checksum === snap.checksum, 'Backup restoration dry-run verified every file checksum');
  } finally {
    fs.rmSync(tmpBackupDir, { recursive: true, force: true });
    fs.rmSync(tmpRestoreDir, { recursive: true, force: true });
  }

  console.log(`\n=== SECURITY TEST SUMMARY: ${passed} passed, ${failed} failed ===`);
  if (failed > 0) {
    process.exit(1);
  }
}

void runSecurityTests();
