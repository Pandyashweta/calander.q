import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import {
  RESET_TOKEN_TTL_MS,
  SESSION_TTL_MS,
  VERIFICATION_CODE_TTL_MS,
} from './security/config.ts';
import { sanitizePublicHttpUrl } from './security/validation.ts';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const MAX_SESSIONS_PER_USER = 10;
const MAX_FAILED_LOGIN_ATTEMPTS = 5;
const LOGIN_LOCKOUT_MS = 15 * 60 * 1000;
const MAX_VERIFY_ATTEMPTS = 5;

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash?: string;
  salt?: string;
  avatar?: string;
  provider: 'email' | 'google' | 'apple';
  emailVerified: boolean;
  verificationCodeHash?: string;
  verificationCodeExpires?: number;
  verificationAttempts?: number;
  resetTokenHash?: string | null;
  resetTokenExpires?: number | null;
  failedLoginAttempts?: number;
  lockoutUntil?: number | null;
  primaryCalendarId?: string;
  timezone?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoredSession {
  tokenHash: string;
  /** Legacy compatibility field (migrated on read; never written on new sessions) */
  token?: string;
  userId: string;
  expiresAt: number;
  createdAt?: string;
}

export interface TransactionalEmail {
  id: string;
  to: string;
  from: string;
  subject: string;
  body: string;
  type: 'verification' | 'password_reset' | 'security_login' | 'reminder' | 'invitation';
  sentAt: string;
  status: 'delivered';
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
}

function resolveDataFile(filename: string): string {
  if (!filename || filename.includes('/') || filename.includes('\\') || filename.includes('..') || filename.includes('\0')) {
    throw new Error('Invalid storage path.');
  }
  const resolved = path.resolve(DATA_DIR, filename);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Storage path out of bounds.');
  }
  return resolved;
}

function assertSafeUserId(userId: string): string {
  if (!userId || typeof userId !== 'string' || !/^[a-zA-Z0-9_-]{4,80}$/.test(userId)) {
    throw new Error('Invalid user identifier.');
  }
  return userId;
}

function readJsonFile<T>(filename: string, defaultValue: T): T {
  ensureDataDir();
  const filePath = resolveDataFile(filename);
  if (!fs.existsSync(filePath)) {
    writeJsonFile(filename, defaultValue);
    return defaultValue;
  }
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return defaultValue;
  }
}

function writeJsonFile<T>(filename: string, data: T) {
  ensureDataDir();
  const filePath = resolveDataFile(filename);
  const tmpPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), { encoding: 'utf-8', mode: 0o600 });
  fs.renameSync(tmpPath, filePath);
}

function timingSafeHexEqual(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
  } catch {
    return false;
  }
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

/**
 * Uses scrypt (OWASP-recommended memory-hard KDF) for all new passwords.
 */
function hashPassword(password: string, salt: string): string {
  const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 }).toString('hex');
  return `scrypt$${derived}`;
}

/**
 * Verifies scrypt hashes (and supports legacy PBKDF2 hashes with transparent upgrade).
 */
function verifyPasswordHash(password: string, salt: string, storedHash: string): { valid: boolean; needsUpgrade: boolean } {
  if (storedHash.startsWith('scrypt$')) {
    const candidate = hashPassword(password, salt);
    return { valid: timingSafeHexEqual(candidate, storedHash), needsUpgrade: false };
  }
  // Legacy PBKDF2-SHA512 verification for existing accounts
  const legacyCandidate = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
  const valid = timingSafeHexEqual(legacyCandidate, storedHash);
  return { valid, needsUpgrade: valid };
}

function generateRandomToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

function generateCode(): string {
  return String(crypto.randomInt(100000, 1000000));
}

function createSessionForUser(userId: string): string {
  const now = Date.now();
  const sessionToken = generateRandomToken();
  const tokenHash = sha256Hex(sessionToken);

  // Prune expired sessions and cap active sessions per user
  let sessions = readJsonFile<StoredSession[]>('sessions.json', []).filter((s) => s.expiresAt > now);
  const userSessions = sessions.filter((s) => s.userId === userId);
  if (userSessions.length >= MAX_SESSIONS_PER_USER) {
    const oldestToKeep = userSessions
      .sort((a, b) => b.expiresAt - a.expiresAt)
      .slice(0, MAX_SESSIONS_PER_USER - 1);
    const keepSet = new Set(oldestToKeep);
    sessions = sessions.filter((s) => s.userId !== userId || keepSet.has(s));
  }

  sessions.push({
    tokenHash,
    userId,
    expiresAt: now + SESSION_TTL_MS,
    createdAt: new Date(now).toISOString(),
  });
  writeJsonFile('sessions.json', sessions);
  return sessionToken;
}

export function revokeAllUserSessions(userId: string): void {
  const now = Date.now();
  const sessions = readJsonFile<StoredSession[]>('sessions.json', []).filter(
    (s) => s.userId !== userId && s.expiresAt > now
  );
  writeJsonFile('sessions.json', sessions);
}

export function sendTransactionalEmail(payload: {
  to: string;
  subject: string;
  body: string;
  type: TransactionalEmail['type'];
}): TransactionalEmail {
  const emails = readJsonFile<TransactionalEmail[]>('emails.json', []);
  const cleanTo = payload.to.toLowerCase().trim().slice(0, 254);
  const emailItem: TransactionalEmail = {
    id: `email-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
    to: cleanTo,
    from: 'no-reply@calander.q',
    subject: payload.subject.slice(0, 200),
    body: payload.body.slice(0, 4000),
    type: payload.type,
    sentAt: new Date().toISOString(),
    status: 'delivered',
  };
  emails.unshift(emailItem);
  writeJsonFile('emails.json', emails.slice(0, 500));
  return emailItem;
}

export function getEmailsForUser(email: string): TransactionalEmail[] {
  const emails = readJsonFile<TransactionalEmail[]>('emails.json', []);
  const clean = email.toLowerCase().trim();
  return emails.filter((e) => e.to === clean);
}

export function signUp(name: string, email: string, password: string): { user: StoredUser; token: string } {
  const users = readJsonFile<StoredUser[]>('users.json', []);
  const cleanEmail = email.toLowerCase().trim();

  if (users.some((u) => u.email === cleanEmail)) {
    throw new Error('An account with this email address already exists.');
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword(password, salt);
  const verificationCode = generateCode();
  const now = new Date().toISOString();
  const safeName = (name.trim() || cleanEmail.split('@')[0]).slice(0, 120);

  const user: StoredUser = {
    id: `usr-${Date.now()}-${crypto.randomBytes(6).toString('hex')}`,
    name: safeName,
    email: cleanEmail,
    passwordHash,
    salt,
    avatar: '',
    provider: 'email',
    emailVerified: false,
    verificationCodeHash: sha256Hex(verificationCode),
    verificationCodeExpires: Date.now() + VERIFICATION_CODE_TTL_MS,
    verificationAttempts: 0,
    failedLoginAttempts: 0,
    lockoutUntil: null,
    primaryCalendarId: 'gregorian',
    timezone: 'UTC',
    createdAt: now,
    updatedAt: now,
  };

  users.push(user);
  writeJsonFile('users.json', users);

  sendTransactionalEmail({
    to: cleanEmail,
    subject: 'Verify your Calander.Q account',
    body: `Hello ${user.name},\n\nThank you for signing up for Calander.Q. Your verification code is:\n\n${verificationCode}\n\nThis code expires in 15 minutes. Enter it in the application to verify your email address.\n\nBest regards,\nThe Calander.Q Team`,
    type: 'verification',
  });

  const sessionToken = createSessionForUser(user.id);
  return { user: sanitizeUser(user), token: sessionToken };
}

export function signIn(email: string, password: string): { user: StoredUser; token: string } {
  const users = readJsonFile<StoredUser[]>('users.json', []);
  const cleanEmail = email.toLowerCase().trim();
  const user = users.find((u) => u.email === cleanEmail);

  if (!user || !user.passwordHash || !user.salt) {
    // Perform dummy scrypt work to mitigate email-enumeration timing side-channels
    crypto.scryptSync(password || 'dummy', 'constant-timing-salt', 64, { N: 16384, r: 8, p: 1 });
    throw new Error('Invalid email or password.');
  }

  const now = Date.now();
  if (user.lockoutUntil && user.lockoutUntil > now) {
    const minutesLeft = Math.max(1, Math.ceil((user.lockoutUntil - now) / 60000));
    throw new Error(`Account temporarily locked due to failed sign-in attempts. Try again in ${minutesLeft} minute(s).`);
  }

  const { valid, needsUpgrade } = verifyPasswordHash(password, user.salt, user.passwordHash);
  if (!valid) {
    user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
    if (user.failedLoginAttempts >= MAX_FAILED_LOGIN_ATTEMPTS) {
      user.lockoutUntil = now + LOGIN_LOCKOUT_MS;
      user.failedLoginAttempts = 0;
    }
    user.updatedAt = new Date(now).toISOString();
    writeJsonFile('users.json', users);
    throw new Error('Invalid email or password.');
  }

  // Successful login: clear failed attempts and upgrade legacy PBKDF2 hash to scrypt
  let changed = false;
  if (user.failedLoginAttempts || user.lockoutUntil) {
    user.failedLoginAttempts = 0;
    user.lockoutUntil = null;
    changed = true;
  }
  if (needsUpgrade) {
    const nextSalt = crypto.randomBytes(16).toString('hex');
    user.salt = nextSalt;
    user.passwordHash = hashPassword(password, nextSalt);
    changed = true;
  }
  if (changed) {
    user.updatedAt = new Date(now).toISOString();
    writeJsonFile('users.json', users);
  }

  sendTransactionalEmail({
    to: cleanEmail,
    subject: 'Security Notification: New login to Calander.Q',
    body: `Hello ${user.name},\n\nA new login was detected for your Calander.Q account on ${new Date().toISOString()}.\nIf this was you, no action is needed.\nIf you did not log in, please reset your password immediately.\n\nBest regards,\nThe Calander.Q Security Team`,
    type: 'security_login',
  });

  const sessionToken = createSessionForUser(user.id);
  return { user: sanitizeUser(user), token: sessionToken };
}

/**
 * Only called AFTER server-side cryptographic verification of the OAuth provider identity token.
 */
export function oauthSignIn(
  email: string,
  name: string,
  provider: 'google' | 'apple',
  avatar?: string
): { user: StoredUser; token: string } {
  const users = readJsonFile<StoredUser[]>('users.json', []);
  const cleanEmail = email.toLowerCase().trim();
  const safeAvatar = sanitizePublicHttpUrl(avatar) || '';
  const safeName = (name.trim() || cleanEmail.split('@')[0]).slice(0, 120);
  let user = users.find((u) => u.email === cleanEmail);

  const now = new Date().toISOString();
  if (!user) {
    user = {
      id: `usr-${Date.now()}-${crypto.randomBytes(6).toString('hex')}`,
      name: safeName,
      email: cleanEmail,
      avatar: safeAvatar,
      provider,
      emailVerified: true,
      primaryCalendarId: 'gregorian',
      timezone: 'UTC',
      createdAt: now,
      updatedAt: now,
    };
    users.push(user);
    writeJsonFile('users.json', users);

    sendTransactionalEmail({
      to: cleanEmail,
      subject: `Welcome to Calander.Q via ${provider === 'google' ? 'Google' : 'Apple'}`,
      body: `Hello ${user.name},\n\nYour account has been connected with ${provider}. You can now view and manage your calendars across all devices.\n\nBest regards,\nThe Calander.Q Team`,
      type: 'verification',
    });
  } else {
    let changed = false;
    if (safeAvatar && !user.avatar) {
      user.avatar = safeAvatar;
      changed = true;
    }
    if (!user.emailVerified) {
      user.emailVerified = true;
      changed = true;
    }
    if (changed) {
      user.updatedAt = now;
      writeJsonFile('users.json', users);
    }
  }

  const sessionToken = createSessionForUser(user.id);
  return { user: sanitizeUser(user), token: sessionToken };
}

export function getUserByToken(token: string): StoredUser | null {
  if (!token || typeof token !== 'string' || token.length < 32 || token.length > 256) {
    return null;
  }
  const now = Date.now();
  const candidateHash = sha256Hex(token);
  const sessions = readJsonFile<StoredSession[]>('sessions.json', []);

  const session = sessions.find((s) => {
    if (s.expiresAt <= now) return false;
    if (s.tokenHash) {
      return timingSafeHexEqual(s.tokenHash, candidateHash);
    }
    if (s.token) {
      return timingSafeHexEqual(s.token, token);
    }
    return false;
  });

  if (!session) return null;

  const users = readJsonFile<StoredUser[]>('users.json', []);
  const user = users.find((u) => u.id === session.userId);
  return user ? sanitizeUser(user) : null;
}

export function logout(token: string): boolean {
  if (!token) return true;
  const candidateHash = sha256Hex(token);
  const now = Date.now();
  const sessions = readJsonFile<StoredSession[]>('sessions.json', []);
  const next = sessions.filter((s) => {
    if (s.expiresAt <= now) return false;
    if (s.tokenHash && timingSafeHexEqual(s.tokenHash, candidateHash)) return false;
    if (s.token && timingSafeHexEqual(s.token, token)) return false;
    return true;
  });
  writeJsonFile('sessions.json', next);
  return true;
}

export function verifyEmail(email: string, code: string): boolean {
  const users = readJsonFile<StoredUser[]>('users.json', []);
  const cleanEmail = email.toLowerCase().trim();
  const user = users.find((u) => u.email === cleanEmail);

  if (!user || !user.verificationCodeHash) {
    throw new Error('Invalid or expired verification code.');
  }
  if (user.verificationCodeExpires && user.verificationCodeExpires < Date.now()) {
    user.verificationCodeHash = undefined;
    user.verificationCodeExpires = undefined;
    writeJsonFile('users.json', users);
    throw new Error('Invalid or expired verification code.');
  }
  if ((user.verificationAttempts || 0) >= MAX_VERIFY_ATTEMPTS) {
    user.verificationCodeHash = undefined;
    user.verificationCodeExpires = undefined;
    writeJsonFile('users.json', users);
    throw new Error('Too many verification attempts. Please request a new code.');
  }

  const candidateHash = sha256Hex(code.trim());
  if (!timingSafeHexEqual(user.verificationCodeHash, candidateHash)) {
    user.verificationAttempts = (user.verificationAttempts || 0) + 1;
    writeJsonFile('users.json', users);
    throw new Error('Invalid or expired verification code.');
  }

  user.emailVerified = true;
  user.verificationCodeHash = undefined;
  user.verificationCodeExpires = undefined;
  user.verificationAttempts = 0;
  user.updatedAt = new Date().toISOString();
  writeJsonFile('users.json', users);
  return true;
}

const GENERIC_RESET_MESSAGE =
  'If an account exists for that email, password reset instructions have been dispatched.';

export function forgotPassword(email: string): string {
  const users = readJsonFile<StoredUser[]>('users.json', []);
  const cleanEmail = email.toLowerCase().trim();
  const user = users.find((u) => u.email === cleanEmail);

  if (!user) {
    return GENERIC_RESET_MESSAGE;
  }

  // Generate 64-bit cryptographically random token (16 hex chars) and store ONLY its SHA-256 hash
  const resetToken = crypto.randomBytes(8).toString('hex');
  user.resetTokenHash = sha256Hex(resetToken);
  user.resetTokenExpires = Date.now() + RESET_TOKEN_TTL_MS;
  user.updatedAt = new Date().toISOString();
  writeJsonFile('users.json', users);

  sendTransactionalEmail({
    to: cleanEmail,
    subject: 'Reset your Calander.Q password',
    body: `Hello ${user.name},\n\nWe received a request to reset your password. Use the reset token below in the app:\n\n${resetToken}\n\nThis token will expire in 15 minutes.\nIf you did not request this, you can safely ignore this email.\n\nBest regards,\nThe Calander.Q Team`,
    type: 'password_reset',
  });

  // Never return the raw reset token to callers
  return GENERIC_RESET_MESSAGE;
}

export function resetPassword(token: string, newPass: string): boolean {
  const cleanToken = token.trim();
  if (!cleanToken || cleanToken.length < 16 || cleanToken.length > 128) {
    throw new Error('Invalid or expired reset token.');
  }

  const candidateHash = sha256Hex(cleanToken);
  const now = Date.now();
  const users = readJsonFile<StoredUser[]>('users.json', []);
  const user = users.find(
    (u) =>
      Boolean(u.resetTokenHash) &&
      (u.resetTokenExpires || 0) > now &&
      timingSafeHexEqual(u.resetTokenHash!, candidateHash)
  );

  if (!user) {
    throw new Error('Invalid or expired reset token.');
  }

  const salt = crypto.randomBytes(16).toString('hex');
  user.passwordHash = hashPassword(newPass, salt);
  user.salt = salt;
  user.resetTokenHash = null;
  user.resetTokenExpires = null;
  user.failedLoginAttempts = 0;
  user.lockoutUntil = null;
  user.updatedAt = new Date(now).toISOString();
  writeJsonFile('users.json', users);

  // Revoke all existing sessions on password change to prevent session hijacking persistence
  revokeAllUserSessions(user.id);

  sendTransactionalEmail({
    to: user.email,
    subject: 'Your Calander.Q password was changed',
    body: `Hello ${user.name},\n\nYour account password has been successfully updated and all prior sessions were signed out. If you did not make this change, please contact support immediately.\n\nBest regards,\nThe Calander.Q Team`,
    type: 'security_login',
  });

  return true;
}

export function updateProfile(
  userId: string,
  updates: { name?: string; timezone?: string; primaryCalendarId?: string; avatar?: string }
): StoredUser {
  assertSafeUserId(userId);
  const users = readJsonFile<StoredUser[]>('users.json', []);
  const user = users.find((u) => u.id === userId);
  if (!user) throw new Error('User not found.');

  if (typeof updates.name === 'string' && updates.name.trim()) {
    user.name = updates.name.trim().slice(0, 120);
  }
  if (typeof updates.timezone === 'string' && updates.timezone.trim()) {
    user.timezone = updates.timezone.trim().slice(0, 64);
  }
  if (typeof updates.primaryCalendarId === 'string' && updates.primaryCalendarId.trim()) {
    user.primaryCalendarId = updates.primaryCalendarId.trim().slice(0, 64);
  }
  if (typeof updates.avatar === 'string') {
    const trimmed = updates.avatar.trim();
    if (!trimmed) {
      user.avatar = '';
    } else {
      const safeAvatar = sanitizePublicHttpUrl(trimmed);
      if (!safeAvatar) {
        throw new Error('Avatar must be a valid HTTPS image URL.');
      }
      user.avatar = safeAvatar;
    }
  }

  user.updatedAt = new Date().toISOString();
  writeJsonFile('users.json', users);
  return sanitizeUser(user);
}

export function deleteAccount(userId: string): boolean {
  assertSafeUserId(userId);
  let users = readJsonFile<StoredUser[]>('users.json', []);
  const target = users.find((u) => u.id === userId);
  if (!target) return false;

  users = users.filter((u) => u.id !== userId);
  writeJsonFile('users.json', users);

  revokeAllUserSessions(userId);

  const eventsFile = resolveDataFile(`events_${userId}.json`);
  if (fs.existsSync(eventsFile)) fs.unlinkSync(eventsFile);

  const prefsFile = resolveDataFile(`prefs_${userId}.json`);
  if (fs.existsSync(prefsFile)) fs.unlinkSync(prefsFile);

  sendTransactionalEmail({
    to: target.email,
    subject: 'Calander.Q Account Deleted',
    body: `Hello ${target.name},\n\nAs requested, your Calander.Q account and all associated personal data have been permanently deleted from our servers.\n\nThank you for using Calander.Q.\n\nBest regards,\nThe Calander.Q Privacy Team`,
    type: 'verification',
  });

  return true;
}

export function getUserEvents(userId: string): unknown[] {
  assertSafeUserId(userId);
  return readJsonFile<unknown[]>(`events_${userId}.json`, []);
}

export function saveUserEvents(userId: string, events: unknown[]): void {
  assertSafeUserId(userId);
  writeJsonFile(`events_${userId}.json`, events);
}

export function getUserPreferences(userId: string): Record<string, unknown> {
  assertSafeUserId(userId);
  return readJsonFile<Record<string, unknown>>(`prefs_${userId}.json`, {});
}

export function saveUserPreferences(userId: string, prefs: Record<string, unknown>): void {
  assertSafeUserId(userId);
  writeJsonFile(`prefs_${userId}.json`, prefs);
}

function sanitizeUser(user: StoredUser): StoredUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    provider: user.provider,
    emailVerified: user.emailVerified,
    primaryCalendarId: user.primaryCalendarId,
    timezone: user.timezone,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}
