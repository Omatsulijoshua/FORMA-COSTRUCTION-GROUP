import {NextResponse} from 'next/server';
import {readDb, verifyPassword, sanitizeUser} from '@/lib/db';
import {createSession, setSessionCookie} from '@/lib/auth';

export async function POST(request) {
  try {
    const body = await request.json();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return NextResponse.json({error: 'Please enter both email and password.'}, {status: 400});
    }

    const db = readDb();
    const user = db.users.find(u => u.email.toLowerCase() === email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({error: 'Invalid email or password.'}, {status: 401});
    }

    const {token} = createSession(user.id);
    const res = NextResponse.json({user: sanitizeUser(user)}, {status: 200});
    return setSessionCookie(res, token);
  } catch {
    return NextResponse.json({error: 'Unable to sign in right now.'}, {status: 500});
  }
}
