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

let memoryFallback: DatabaseSchema = {
  users: [],
  history: [],
};

function ensureDbLoaded(): DatabaseSchema {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      const initial: DatabaseSchema = { users: [], history: [] };
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return memoryFallback;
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

