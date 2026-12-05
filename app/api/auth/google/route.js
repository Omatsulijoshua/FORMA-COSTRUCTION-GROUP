import crypto from 'node:crypto';
import {NextResponse} from 'next/server';
import {readDb, writeDb, sanitizeUser} from '@/lib/db';
import {createSession, setSessionCookie} from '@/lib/auth';

export async function POST(request) {
  try {
    const body = await request.json();
    const email = String(body.email || 'alex.morgan@gmail.com').trim().toLowerCase();
    const name = String(body.name || email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase())).trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({error: 'Please enter a valid Google email address.'}, {status: 400});
    }

    const db = readDb();
    let user = db.users.find(u => u.email.toLowerCase() === email);
    if (!user) {
      user = {
        id: `usr_${crypto.randomBytes(8).toString('hex')}`,
        name: name || 'Google User',
        email,
        company: 'Google Workspace Account',
        role: 'Project Partner',
        provider: 'google',
        passwordHash: '',
        createdAt: new Date().toISOString(),
      };
      db.users.push(user);
      writeDb(db);
    }

    const {token} = createSession(user.id);
    const res = NextResponse.json({user: sanitizeUser(user)}, {status: 200});
    return setSessionCookie(res, token);
  } catch {
    return NextResponse.json({error: 'Unable to continue with Google right now.'}, {status: 500});
  }
}
