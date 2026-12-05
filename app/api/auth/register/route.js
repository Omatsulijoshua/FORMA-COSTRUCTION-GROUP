import crypto from 'node:crypto';
import {NextResponse} from 'next/server';
import {readDb, writeDb, hashPassword, sanitizeUser} from '@/lib/db';
import {createSession, setSessionCookie} from '@/lib/auth';

export async function POST(request) {
  try {
    const body = await request.json();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const company = String(body.company || '').trim() || 'Independent Developer';
    const role = String(body.role || '').trim() || 'Project Client';

    if (name.length < 2) {
      return NextResponse.json({error: 'Please enter your full name.'}, {status: 400});
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({error: 'Please enter a valid work email address.'}, {status: 400});
    }
    if (password.length < 6) {
      return NextResponse.json({error: 'Password must be at least 6 characters.'}, {status: 400});
    }

    const db = readDb();
    const existing = db.users.find(u => u.email.toLowerCase() === email);
    if (existing) {
      return NextResponse.json({error: 'An account with this email already exists. Please sign in.'}, {status: 409});
    }

    const user = {
      id: `usr_${crypto.randomBytes(8).toString('hex')}`,
      name,
      email,
      company,
      role,
      provider: 'credentials',
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    writeDb(db);

    const {token} = createSession(user.id);
    const res = NextResponse.json({user: sanitizeUser(user)}, {status: 201});
    return setSessionCookie(res, token);
  } catch {
    return NextResponse.json({error: 'Unable to create account right now.'}, {status: 500});
  }
}
