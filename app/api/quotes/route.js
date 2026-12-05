import {NextResponse} from 'next/server';
import {readDb, writeDb} from '@/lib/db';
import {getCurrentUser} from '@/lib/auth';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({error: 'Sign in required to view quotes.'}, {status: 401});
  }
  const db = readDb();
  return NextResponse.json({quotes: db.quotes}, {status: 200});
}

export async function POST(request) {
  try {
    const body = await request.json();
    const email = String(body.email || '').trim().toLowerCase();
    const scope = String(body.scope || '').trim();
    const name = String(body.name || email.split('@')[0] || 'Project Lead').trim();
    const company = String(body.company || 'Direct Inquiry').trim();
    const trade = String(body.trade || 'Steel Structures').trim();
    const storeys = String(body.storeys || 'TBD').trim();
    const tonnage = String(body.tonnage || 'TBD').trim();
    const targetStart = String(body.targetStart || 'Next Quarter').trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({error: 'Please enter a valid work email.'}, {status: 400});
    }
    if (scope.length < 3) {
      return NextResponse.json({error: 'Please describe your project scope.'}, {status: 400});
    }

    const user = await getCurrentUser();
    const db = readDb();
    const refNum = 1043 + db.quotes.length;
    const quote = {
      id: `FRM-2026-${refNum}`,
      userId: user?.id || null,
      name,
      email,
      company,
      trade,
      scope,
      storeys,
      tonnage,
      targetStart,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };
    db.quotes.unshift(quote);
    writeDb(db);

    return NextResponse.json({quote}, {status: 201});
  } catch {
    return NextResponse.json({error: 'Unable to submit quote request.'}, {status: 500});
  }
}
