import crypto from 'node:crypto';
import {cookies} from 'next/headers';
import {readDb, writeDb, sanitizeUser} from './db';

export const SESSION_COOKIE = 'forma_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const SECRET = process.env.FORMA_AUTH_SECRET || 'forma-construction-group-local-dev-secret-2026';

function signToken(sessionId) {
  const sig = crypto.createHmac('sha256', SECRET).update(sessionId).digest('hex');
  return `${sessionId}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [sessionId, sig] = token.split('.');
  if (!sessionId || !sig) return null;
  const expected = crypto.createHmac('sha256', SECRET).update(sessionId).digest('hex');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return sessionId;
}

export function createSession(userId) {
  const db = readDb();
  const now = Date.now();
  const sessionId = `ses_${crypto.randomBytes(24).toString('hex')}`;
  const expiresAt = new Date(now + SESSION_TTL_MS).toISOString();
  // Clean expired sessions opportunistically
  db.sessions = db.sessions.filter(s => new Date(s.expiresAt).getTime() > now);
  db.sessions.push({id: sessionId, userId, createdAt: new Date(now).toISOString(), expiresAt});
  writeDb(db);
  return {token: signToken(sessionId), expiresAt};
}

export function destroySessionByToken(token) {
  const sessionId = verifyToken(token);
  if (!sessionId) return;
  const db = readDb();
  db.sessions = db.sessions.filter(s => s.id !== sessionId);
  writeDb(db);
}

export function getUserByToken(token) {
  const sessionId = verifyToken(token);
  if (!sessionId) return null;
  const db = readDb();
  const now = Date.now();
  const session = db.sessions.find(s => s.id === sessionId && new Date(s.expiresAt).getTime() > now);
  if (!session) return null;
  const user = db.users.find(u => u.id === session.userId);
  return sanitizeUser(user);
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  return getUserByToken(token);
}

function shouldUseSecureCookie(request) {
  if (process.env.FORMA_COOKIE_SECURE === 'true') return true;
  if (request) {
    const proto = request.headers?.get?.('x-forwarded-proto');
    if (proto === 'https') return true;
    if (typeof request.url === 'string' && request.url.startsWith('https://')) return true;
  }
  return false;
}

export function setSessionCookie(response, token, request = null) {
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: shouldUseSecureCookie(request),
    path: '/',
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
  return response;
}

export function clearSessionCookie(response, request = null) {
  response.cookies.set(SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: shouldUseSecureCookie(request),
    path: '/',
    maxAge: 0,
  });
  return response;
}
