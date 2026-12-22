import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export const DEFAULT_NOTEBOOK_ID = 'nb_personal';

export function hashToken(token) {
  return createHash('sha256').update(token, 'utf8').digest('hex');
}

export function openDatabase(dbPath) {
  if (typeof dbPath !== 'string' || dbPath.length === 0) throw new Error('database path is required');
  if (dbPath !== ':memory:') fs.mkdirSync(path.dirname(path.resolve(dbPath)), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = FULL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS notebooks (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      rev INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS devices (
      id TEXT PRIMARY KEY,
      notebook_id TEXT NOT NULL REFERENCES notebooks(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL,
      revoked_at TEXT,
      last_seen_at TEXT
    );
    CREATE TABLE IF NOT EXISTS tasks (
      notebook_id TEXT NOT NULL REFERENCES notebooks(id) ON DELETE CASCADE,
      id TEXT NOT NULL,
      title TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      start_time TEXT,
      end_time TEXT,
      completed_at TEXT,
      color INTEGER,
      auto_tone INTEGER,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      deleted_at TEXT,
      version INTEGER NOT NULL,
      PRIMARY KEY (notebook_id, id)
    );
    CREATE INDEX IF NOT EXISTS tasks_by_version ON tasks (notebook_id, version);
    CREATE TABLE IF NOT EXISTS processed_ops (
      notebook_id TEXT NOT NULL REFERENCES notebooks(id) ON DELETE CASCADE,
      op_id TEXT NOT NULL,
      task_id TEXT NOT NULL,
      version INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (notebook_id, op_id)
    );
  `);
  const taskColumns = db.prepare('PRAGMA table_info(tasks)').all();
  if (!taskColumns.some(column => column.name === 'color')) {
    // Existing version-1 databases gain the nullable auto/manual color column without losing rows.
    db.exec('ALTER TABLE tasks ADD COLUMN color INTEGER');
  }
  if (!taskColumns.some(column => column.name === 'auto_tone')) {
    // auto_tone remembers the balanced automatic color; older rows fall back to their stable hash.
    db.exec('ALTER TABLE tasks ADD COLUMN auto_tone INTEGER');
  }
  if (!taskColumns.some(column => column.name === 'start_time')) {
    // NULL/NULL means all-day. Existing rows therefore keep their whole-day meaning.
    db.exec('ALTER TABLE tasks ADD COLUMN start_time TEXT');
  }
  if (!taskColumns.some(column => column.name === 'end_time')) {
    db.exec('ALTER TABLE tasks ADD COLUMN end_time TEXT');
  }
  if (!taskColumns.some(column => column.name === 'completed_at')) {
    // NULL means not completed. Completion is explicit user intent, separate from passing the end time.
    db.exec('ALTER TABLE tasks ADD COLUMN completed_at TEXT');
  }
  ensureNotebook(db, DEFAULT_NOTEBOOK_ID, '个人记事簿');
  return db;
}

export function ensureNotebook(db, id = DEFAULT_NOTEBOOK_ID, name = '个人记事簿') {
  const now = new Date().toISOString();
  db.prepare('INSERT OR IGNORE INTO notebooks (id, name, rev, created_at) VALUES (?, ?, 0, ?)').run(id, name, now);
}

export function issueToken(db, { notebookId = DEFAULT_NOTEBOOK_ID, name = '未命名设备' } = {}) {
  ensureNotebook(db, notebookId);
  const cleanName = String(name ?? '').trim().slice(0, 80) || '未命名设备';
  const deviceId = `dev_${randomBytes(8).toString('hex')}`;
  const token = `nbd_${randomBytes(32).toString('base64url')}`;
  const now = new Date().toISOString();
  db.prepare('INSERT INTO devices (id, notebook_id, name, token_hash, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(deviceId, notebookId, cleanName, hashToken(token), now);
  return { deviceId, notebookId, name: cleanName, token };
}

export function revokeToken(db, deviceId) {
  const result = db.prepare('UPDATE devices SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL')
    .run(new Date().toISOString(), deviceId);
  return result.changes > 0;
}

export function listDevices(db) {
  return db.prepare(`
    SELECT id, notebook_id, name, created_at, revoked_at, last_seen_at
    FROM devices ORDER BY created_at ASC, id ASC
  `).all().map(row => ({
    deviceId: row.id,
    notebookId: row.notebook_id,
    name: row.name,
    createdAt: row.created_at,
    revokedAt: row.revoked_at,
    lastSeenAt: row.last_seen_at,
  }));
}

export function mapTaskRow(row) {
  return {
    id: row.id,
    title: row.title,
    startDate: row.start_date,
    endDate: row.end_date,
    startTime: row.start_time ?? null,
    endTime: row.end_time ?? null,
    completedAt: row.completed_at ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at,
    color: Number.isInteger(row.color) && row.color >= 0 && row.color < 4
      ? row.color
      : (typeof row.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(row.color) ? row.color.toLowerCase() : null),
    autoTone: Number.isInteger(row.auto_tone) && row.auto_tone >= 0 && row.auto_tone < 8 ? row.auto_tone : null,
    version: row.version,
  };
}

export function getTaskRow(db, notebookId, taskId) {
  return db.prepare(`
    SELECT id, title, start_date, end_date, start_time, end_time, completed_at, color, auto_tone, created_at, updated_at, deleted_at, version
    FROM tasks WHERE notebook_id = ? AND id = ?
  `).get(notebookId, taskId);
}

export function getNotebookRevision(db, notebookId = DEFAULT_NOTEBOOK_ID) {
  const row = db.prepare('SELECT rev FROM notebooks WHERE id = ?').get(notebookId);
  return row ? row.rev : 0;
}
