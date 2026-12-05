import {NextResponse} from 'next/server';
import {readDb, writeDb} from '@/lib/db';
import {getCurrentUser} from '@/lib/auth';

export async function GET() {
  const db = readDb();
  return NextResponse.json({projects: db.projects}, {status: 200});
}

export async function POST(request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({error: 'Sign in required to create a project.'}, {status: 401});
  }
  try {
    const body = await request.json();
    const name = String(body.name || '').trim();
    const location = String(body.location || 'Metropolitan Corridor').trim();
    const trade = String(body.trade || 'Steel Structures').trim();
    const scale = String(body.scale || '12 Storeys · Structural Frame').trim();
    const cranesAssigned = Math.max(1, Math.min(11, Number(body.cranesAssigned) || 2));

    if (name.length < 2) {
      return NextResponse.json({error: 'Please enter a project name.'}, {status: 400});
    }

    const db = readDb();
    const project = {
      id: `PRJ-${String(db.projects.length + 1).padStart(2, '0')}`,
      name,
      location,
      trade,
      scale,
      progress: 12,
      activeFloor: 'Site Mobilization',
      status: 'Active',
      cranesAssigned,
      createdAt: new Date().toISOString(),
    };
    db.projects.unshift(project);
    writeDb(db);
    return NextResponse.json({project}, {status: 201});
  } catch {
    return NextResponse.json({error: 'Unable to create project.'}, {status: 500});
  }
}
