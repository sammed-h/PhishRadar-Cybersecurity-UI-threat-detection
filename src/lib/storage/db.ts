import fs from 'node:fs';
import path from 'node:path';
import type { SavedAnalysisRecord, UserProfile } from '@/types/threat';

export interface StoredUser extends UserProfile {
  passwordHash: string;
}

interface DatabaseSchema {
  users: StoredUser[];
  history: SavedAnalysisRecord[];
}

const DATA_DIR = path.join(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'cybershield-db.json');

/** Built-in demo analyst account so test logins work on fresh/ephemeral deployments. */
const DEMO_USER: StoredUser = {
  id: 'demo-analyst-001',
  name: 'Demo Security Analyst',
  email: 'demo@cybershield.ai',
  role: 'analyst',
  createdAt: '2026-01-01T00:00:00.000Z',
  // scrypt hash for "Demo@12345"
  passwordHash:
    '84c2201454a50b90991cf5d16a99b9b6:d5e8f19cf0b22106455a853939db3229057c3d5e16910b45b5db4de9f0142997e1c3476170ee558504ea44e0c043bbd270070e62fdabac3b3db67dd4448b5f1f',
  preferences: {
    defaultExternalIntelConsent: false,
    defaultAiAnalysisConsent: false,
    redactSensitiveInExports: true,
  },
};

function ensureSeededUsers(db: DatabaseSchema): DatabaseSchema {
  const hasDemo = db.users.some(
    (u) => u.id === DEMO_USER.id || u.email.toLowerCase() === DEMO_USER.email
  );
  if (!hasDemo) {
    db.users.unshift({ ...DEMO_USER, preferences: { ...DEMO_USER.preferences } });
  }
  return db;
}

let memoryFallback: DatabaseSchema = ensureSeededUsers({
  users: [],
  history: [],
});

function ensureDbLoaded(): DatabaseSchema {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      const initial = ensureSeededUsers({ users: [], history: [] });
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    return ensureSeededUsers({
      users: Array.isArray(parsed.users) ? parsed.users : [],
      history: Array.isArray(parsed.history) ? parsed.history : [],
    });
  } catch {
    return ensureSeededUsers(memoryFallback);
  }
}

function saveDb(db: DatabaseSchema): void {
  memoryFallback = db;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
  } catch {
    // Keep memory fallback silently if directory is read-only
  }
}

export function findUserByEmail(email: string): StoredUser | undefined {
  const db = ensureDbLoaded();
  return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function findUserById(id: string): StoredUser | undefined {
  const db = ensureDbLoaded();
  return db.users.find((u) => u.id === id);
}

export function createUser(user: StoredUser): StoredUser {
  const db = ensureDbLoaded();
  db.users.push(user);
  saveDb(db);
  return user;
}

export function updateUserProfile(
  userId: string,
  updates: Partial<Pick<StoredUser, 'name' | 'preferences'>>
): StoredUser | undefined {
  const db = ensureDbLoaded();
  const idx = db.users.findIndex((u) => u.id === userId);
  if (idx === -1) return undefined;
  const current = db.users[idx];
  db.users[idx] = {
    ...current,
    name: updates.name ?? current.name,
    preferences: updates.preferences
      ? { ...current.preferences, ...updates.preferences }
      : current.preferences,
  };
  saveDb(db);
  return db.users[idx];
}

export function saveAnalysisRecord(record: SavedAnalysisRecord): SavedAnalysisRecord {
  const db = ensureDbLoaded();
  db.history.unshift(record);
  // Retain up to 500 recent records across users
  if (db.history.length > 500) {
    db.history = db.history.slice(0, 500);
  }
  saveDb(db);
  return record;
}

export function getUserHistory(userId: string): SavedAnalysisRecord[] {
  const db = ensureDbLoaded();
  return db.history.filter((h) => h.userId === userId);
}

export function deleteUserHistoryRecord(userId: string, recordId: string): boolean {
  const db = ensureDbLoaded();
  const initialLen = db.history.length;
  db.history = db.history.filter((h) => !(h.userId === userId && h.id === recordId));
  if (db.history.length !== initialLen) {
    saveDb(db);
    return true;
  }
  return false;
}

