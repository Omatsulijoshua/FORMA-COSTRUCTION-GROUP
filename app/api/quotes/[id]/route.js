import {NextResponse} from 'next/server';
import {readDb, writeDb} from '@/lib/db';
import {getCurrentUser} from '@/lib/auth';

const VALID_STATUSES = ['Pending', 'In Review', 'Approved'];

export async function PATCH(request, context) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({error: 'Unauthorized.'}, {status: 401});
  }
  const {id} = await context.params;
  try {
    const body = await request.json();
    const status = String(body.status || '').trim();
    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json({error: 'Invalid quote status.'}, {status: 400});
    }
    const db = readDb();
    const quote = db.quotes.find(q => q.id === id);
    if (!quote) {
      return NextResponse.json({error: 'Quote not found.'}, {status: 404});
    }
    quote.status = status;
    writeDb(db);
    return NextResponse.json({quote}, {status: 200});
  } catch {
    return NextResponse.json({error: 'Unable to update quote.'}, {status: 500});
  }
}
