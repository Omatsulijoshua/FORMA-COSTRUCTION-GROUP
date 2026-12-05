import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';

const IS_SERVERLESS = Boolean(
  process.env.NETLIFY ||
  process.env.AWS_LAMBDA_FUNCTION_NAME ||
  process.env.LAMBDA_TASK_ROOT ||
  process.env.VERCEL
);
const DATA_DIR = IS_SERVERLESS
  ? path.join(os.tmpdir(), 'forma-data')
  : path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'forma-db.json');

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function createSeedDb() {
  const now = new Date().toISOString();
  const demoUserId = 'usr_forma_demo';
  return {
    users: [
      {
        id: demoUserId,
        name: 'Marcus Vance',
        email: 'demo@forma.com',
        company: 'FORMA Construction Group',
        role: 'Lead Structural Engineer',
        provider: 'credentials',
        passwordHash: hashPassword('Forma2026!'),
        createdAt: now,
      },
    ],
    sessions: [],
    quotes: [
      {
        id: 'FRM-2026-1042',
        userId: demoUserId,
        name: 'Elena Rostova',
        email: 'elena@meridiandev.com',
        company: 'Meridian Urban Developments',
        trade: 'Steel Structures',
        scope: '14-storey commercial steel frame & curtain-wall coordination',
        storeys: '14 Storeys',
        tonnage: '2,400 T',
        targetStart: '2026-Q3',
        status: 'In Review',
        createdAt: now,
      },
      {
        id: 'FRM-2026-1038',
        userId: demoUserId,
        name: 'David Okonkwo',
        email: 'd.okonkwo@northgatecivil.io',
        company: 'Northgate Infrastructure',
        trade: 'Civil Works',
        scope: '420m post-tensioned viaduct span & heavy pier formwork',
        storeys: 'Bridge Span',
        tonnage: '4,100 T',
        targetStart: '2026-Q4',
        status: 'Approved',
        createdAt: now,
      },
      {
        id: 'FRM-2026-1031',
        userId: demoUserId,
        name: 'Sarah Lindholm',
        email: 'sarah@harborcore.com',
        company: 'Harbor Core Holdings',
        trade: 'Concrete',
        scope: '22-storey slipform concrete core & post-tensioned floor slabs',
        storeys: '22 Storeys',
        tonnage: '18,600 m³',
        targetStart: '2026-Q2',
        status: 'Pending',
        createdAt: now,
      },
    ],
    projects: [
      {
        id: 'PRJ-01',
        name: 'Meridian Tower',
        location: 'Downtown Financial Corridor',
        trade: 'Steel Structures',
        scale: '14 Storeys · 28,400 m²',
        progress: 100,
        activeFloor: 'Floor 08 Handover',
        status: 'Complete',
        cranesAssigned: 2,
        createdAt: now,
      },
      {
        id: 'PRJ-02',
        name: 'Northgate Viaduct',
        location: 'East River Transit Link',
        trade: 'Civil Works',
        scale: '420 m Deck Span',
        progress: 100,
        activeFloor: 'Final Load Test',
        status: 'Complete',
        cranesAssigned: 3,
        createdAt: now,
      },
      {
        id: 'PRJ-03',
        name: 'Apex Logistics Hub',
        location: 'West Port Industrial Park',
        trade: 'Steel Structures',
        scale: '64,000 m² Long-Span',
        progress: 94,
        activeFloor: 'Roof Truss Bay 12',
        status: 'Active',
        cranesAssigned: 4,
        createdAt: now,
      },
      {
        id: 'PRJ-04',
        name: 'Harbor Core Tower',
        location: 'Waterfront District',
        trade: 'Concrete',
        scale: '22 Storeys · C50/60 Core',
        progress: 68,
        activeFloor: 'Level 15 Slipform',
        status: 'Active',
        cranesAssigned: 2,
        createdAt: now,
      },
    ],
  };
}

function ensureDbFile() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, {recursive: true});
    }
    if (!fs.existsSync(DB_PATH)) {
      const seed = globalThis.__formaDb || createSeedDb();
      globalThis.__formaDb = seed;
      fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf8');
    }
  } catch {
    if (!globalThis.__formaDb) globalThis.__formaDb = createSeedDb();
  }
}

export function readDb() {
  ensureDbFile();
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    if (!parsed.users || !parsed.quotes || !parsed.projects) {
      const seed = createSeedDb();
      writeDb(seed);
      return seed;
    }
    if (!parsed.sessions) parsed.sessions = [];
    globalThis.__formaDb = parsed;
    return parsed;
  } catch {
    if (globalThis.__formaDb) return globalThis.__formaDb;
    const seed = createSeedDb();
    globalThis.__formaDb = seed;
    return seed;
  }
}

export function writeDb(db) {
  globalThis.__formaDb = db;
  try {
    ensureDbFile();
    const tmpPath = `${DB_PATH}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
    fs.renameSync(tmpPath, DB_PATH);
  } catch {
    // Fallback to in-memory state if filesystem is strictly read-only
  }
}

export function sanitizeUser(user) {
  if (!user) return null;
  const {passwordHash, ...safe} = user;
  return safe;
}
