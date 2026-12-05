import {NextResponse} from 'next/server';
import {cookies} from 'next/headers';
import {SESSION_COOKIE, destroySessionByToken, clearSessionCookie} from '@/lib/auth';

export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) destroySessionByToken(token);
  const res = NextResponse.json({ok: true}, {status: 200});
  return clearSessionCookie(res);
}
