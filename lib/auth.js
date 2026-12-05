import crypto from 'node:crypto';
import {cookies} from 'next/headers';
import {readDb, writeDb, sanitizeUser} from './db';

export const SESSION_COOKIE = 'forma_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const SECRET = process.env.FORMA_AUTH_SECRET || 'forma-construction-group-local-dev-secret-2026';

function signPayload(payloadObj) {
  const encoded = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyPayload(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;
  const expected = crypto.createHmac('sha256', SECRET).update(encoded).digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!data || !data.id || !data.exp || Number(data.exp) <= Date.now()) return null;
    return data;
  } catch {
    return null;
  }
}

export function createSession(userIdOrObj) {
  const db = readDb();
  const now = Date.now();
  const userObj = typeof userIdOrObj === 'string'
    ? db.users.find(u => u.id === userIdOrObj)
    : userIdOrObj;
  const safe = sanitizeUser(userObj) || {id: String(userIdOrObj), name: 'Partner', email: '', company: 'FORMA', role: 'Partner', provider: 'credentials'};
  const sessionId = `ses_${crypto.randomBytes(20).toString('hex')}`;
  const exp = now + SESSION_TTL_MS;
  const expiresAt = new Date(exp).toISOString();

  db.sessions = (db.sessions || []).filter(s => new Date(s.expiresAt).getTime() > now);
  db.sessions.push({id: sessionId, userId: safe.id, createdAt: new Date(now).toISOString(), expiresAt});
  writeDb(db);

  const token = signPayload({
    sid: sessionId,
    id: safe.id,
    name: safe.name,
    email: safe.email,
    company: safe.company,
    role: safe.role,
    provider: safe.provider,
    exp,
  });
  return {token, expiresAt};
}

export function destroySessionByToken(token) {
  const payload = verifyPayload(token);
  if (!payload || !payload.sid) return;
  const db = readDb();
  db.sessions = (db.sessions || []).filter(s => s.id !== payload.sid);
  writeDb(db);
}

export function getUserByToken(token) {
  const payload = verifyPayload(token);
  if (!payload) return null;
  const db = readDb();
  // If user exists in local DB, return latest record; otherwise trust HMAC-verified stateless token (serverless cold-start safe).
  const dbUser = db.users.find(u => u.id === payload.id);
  if (dbUser) return sanitizeUser(dbUser);
  return {
    id: payload.id,
    name: payload.name,
    email: payload.email,
    company: payload.company,
    role: payload.role,
    provider: payload.provider,
  };
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  return getUserByToken(token);
}

function shouldUseSecureCookie(request) {
  if (process.env.FORMA_COOKIE_SECURE === 'true' || process.env.NETLIFY === 'true') return true;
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
