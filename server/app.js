import http from 'node:http';
import {
  HEALTH_PATH,
  LIMITS,
  PROTOCOL_VERSION,
  SYNC_PATH,
  isIsoTimestamp,
  isAutoTone,
  isOpId,
  isPlainObject,
  isTaskColor,
  isTaskId,
  validateTaskFields,
} from '../shared/protocol.js';
import { getNotebookRevision, getTaskRow, hashToken, mapTaskRow } from './db.js';

class RequestError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

function sendJson(res, status, payload, extraHeaders = {}) {
  if (res.headersSent || res.destroyed) return;
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...extraHeaders,
  });
  res.end(body);
}

function readJson(req) {
  const contentType = String(req.headers['content-type'] ?? '').split(';')[0].trim().toLowerCase();
  if (contentType !== 'application/json') return Promise.reject(new RequestError(415, 'unsupported_media_type'));
  const declared = Number(req.headers['content-length']);
  if (Number.isFinite(declared) && declared > LIMITS.bodyBytes) {
    req.resume();
    return Promise.reject(new RequestError(413, 'payload_too_large'));
  }
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let settled = false;
    const fail = error => {
      if (settled) return;
      settled = true;
      reject(error);
    };
    req.on('data', chunk => {
      if (settled) return;
      size += chunk.length;
      if (size > LIMITS.bodyBytes) {
        fail(new RequestError(413, 'payload_too_large'));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (settled) return;
      settled = true;
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new RequestError(400, 'invalid_json'));
      }
    });
    req.on('aborted', () => fail(new RequestError(400, 'request_aborted')));
    req.on('error', () => fail(new RequestError(400, 'request_error')));
  });
}

function bearerToken(req) {
  const raw = req.headers.authorization;
  if (typeof raw !== 'string') return null;
  const match = /^Bearer ([A-Za-z0-9_-]{20,512})$/.exec(raw);
  return match ? match[1] : null;
}

function authenticate(db, token) {
  if (token === null) return null;
  const row = db.prepare(`
    SELECT d.id AS device_id, d.notebook_id, d.name AS device_name, d.revoked_at
    FROM devices d WHERE d.token_hash = ?
  `).get(hashToken(token));
  if (!row || row.revoked_at !== null) return null;
  return { deviceId: row.device_id, notebookId: row.notebook_id, name: row.device_name };
}

function validateOperation(raw, now) {
  if (!isPlainObject(raw)) return null;
  if (!isOpId(raw.opId) || !isTaskId(raw.taskId)) return null;
  if (!Number.isInteger(raw.baseVersion) || raw.baseVersion < 0) return null;
  if (raw.kind === 'delete') {
    return { opId: raw.opId, taskId: raw.taskId, kind: 'delete', baseVersion: raw.baseVersion };
  }
  if (raw.kind !== 'put' || !isPlainObject(raw.data)) return null;
  const fields = validateTaskFields(raw.data);
  if (!fields.ok) return null;
  if (raw.data.color !== undefined && !isTaskColor(raw.data.color)) return null;
  const color = typeof raw.data.color === 'string' ? raw.data.color.toLowerCase()
    : (raw.data.color === undefined ? null : raw.data.color);
  if (raw.data.autoTone !== undefined && !isAutoTone(raw.data.autoTone)) return null;
  const autoTone = raw.data.autoTone === undefined ? null : raw.data.autoTone;
  if (raw.data.completedAt !== undefined && raw.data.completedAt !== null && !isIsoTimestamp(raw.data.completedAt)) return null;
  const completedAt = raw.data.completedAt ?? null;
  const createdAt = isIsoTimestamp(raw.data.createdAt) ? raw.data.createdAt : now;
  return {
    opId: raw.opId,
    taskId: raw.taskId,
    kind: 'put',
    baseVersion: raw.baseVersion,
    data: { ...fields.value, color, autoTone, completedAt, createdAt },
  };
}

function validateSyncRequest(raw, now) {
  if (!isPlainObject(raw)) return null;
  if (!Number.isInteger(raw.cursor) || raw.cursor < 0) return null;
  if (raw.deviceId !== undefined && typeof raw.deviceId !== 'string') return null;
  if (!Array.isArray(raw.operations) || raw.operations.length > LIMITS.operationsPerSync) return null;
  const operations = [];
  for (const item of raw.operations) {
    const op = validateOperation(item, now);
    if (op === null) return null;
    operations.push(op);
  }
  return { cursor: raw.cursor, operations };
}

function processSync(db, device, cursor, operations, now) {
  const notebookId = device.notebookId;
  const receipts = [];
  db.exec('BEGIN IMMEDIATE');
  try {
    let rev = getNotebookRevision(db, notebookId);
    if (cursor > rev) throw new RequestError(409, 'cursor_ahead');

    const seenProcessed = db.prepare('SELECT version FROM processed_ops WHERE notebook_id = ? AND op_id = ?');
    const insertProcessed = db.prepare(`
      INSERT INTO processed_ops (notebook_id, op_id, task_id, version, created_at) VALUES (?, ?, ?, ?, ?)
    `);
    const insertTask = db.prepare(`
      INSERT INTO tasks (notebook_id, id, title, start_date, end_date, start_time, end_time, completed_at, color, auto_tone, created_at, updated_at, deleted_at, version)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?)
    `);
    const updateTask = db.prepare(`
      UPDATE tasks SET title = ?, start_date = ?, end_date = ?, start_time = ?, end_time = ?, completed_at = ?, color = ?, auto_tone = ?, updated_at = ?, deleted_at = NULL, version = ?
      WHERE notebook_id = ? AND id = ?
    `);
    const deleteTask = db.prepare(`
      UPDATE tasks SET deleted_at = ?, updated_at = ?, version = ? WHERE notebook_id = ? AND id = ?
    `);

    for (const op of operations) {
      const processed = seenProcessed.get(notebookId, op.opId);
      if (processed) {
        receipts.push({ opId: op.opId, status: 'accepted', version: processed.version });
        continue;
      }
      const row = getTaskRow(db, notebookId, op.taskId);
      const current = row ? mapTaskRow(row) : null;
      const timestamp = now();

      if (op.kind === 'put') {
        if (!row) {
          if (op.baseVersion !== 0) {
            receipts.push({ opId: op.opId, status: 'conflict', reason: 'missing', current: null });
            continue;
          }
          rev += 1;
          insertTask.run(notebookId, op.taskId, op.data.title, op.data.startDate, op.data.endDate, op.data.startTime, op.data.endTime, op.data.completedAt, op.data.color, op.data.autoTone, op.data.createdAt, timestamp, rev);
          insertProcessed.run(notebookId, op.opId, op.taskId, rev, timestamp);
          receipts.push({ opId: op.opId, status: 'accepted', version: rev });
          continue;
        }
        if (row.version !== op.baseVersion) {
          receipts.push({ opId: op.opId, status: 'conflict', reason: 'version_mismatch', current });
          continue;
        }
        rev += 1;
        updateTask.run(op.data.title, op.data.startDate, op.data.endDate, op.data.startTime, op.data.endTime, op.data.completedAt, op.data.color, op.data.autoTone, timestamp, rev, notebookId, op.taskId);
        insertProcessed.run(notebookId, op.opId, op.taskId, rev, timestamp);
        receipts.push({ opId: op.opId, status: 'accepted', version: rev });
        continue;
      }

      // kind === 'delete'
      if (!row) {
        if (op.baseVersion !== 0) {
          receipts.push({ opId: op.opId, status: 'conflict', reason: 'missing', current: null });
          continue;
        }
        // A task created and deleted without ever reaching the server leaves no row.
        insertProcessed.run(notebookId, op.opId, op.taskId, 0, timestamp);
        receipts.push({ opId: op.opId, status: 'accepted', version: 0 });
        continue;
      }
      if (row.version !== op.baseVersion) {
        receipts.push({ opId: op.opId, status: 'conflict', reason: 'version_mismatch', current });
        continue;
      }
      if (row.deleted_at !== null) {
        insertProcessed.run(notebookId, op.opId, op.taskId, row.version, timestamp);
        receipts.push({ opId: op.opId, status: 'accepted', version: row.version });
        continue;
      }
      rev += 1;
      deleteTask.run(timestamp, timestamp, rev, notebookId, op.taskId);
      insertProcessed.run(notebookId, op.opId, op.taskId, rev, timestamp);
      receipts.push({ opId: op.opId, status: 'accepted', version: rev });
    }

    db.prepare('UPDATE notebooks SET rev = ? WHERE id = ?').run(rev, notebookId);
    db.prepare('UPDATE devices SET last_seen_at = ? WHERE id = ?').run(now(), device.deviceId);
    const rows = db.prepare(`
      SELECT id, title, start_date, end_date, start_time, end_time, completed_at, color, auto_tone, created_at, updated_at, deleted_at, version
      FROM tasks WHERE notebook_id = ? AND version > ? ORDER BY version ASC, id ASC
    `).all(notebookId, cursor);
    db.exec('COMMIT');
    return { cursor: rev, receipts, changes: rows.map(mapTaskRow) };
  } catch (error) {
    try { db.exec('ROLLBACK'); } catch { /* the transaction may already be closed */ }
    throw error;
  }
}

class SlidingWindowLimiter {
  constructor(limit, windowMs, nowMs) {
    this.limit = limit;
    this.windowMs = windowMs;
    this.nowMs = nowMs;
    this.events = new Map();
  }

  allow(key) {
    const now = this.nowMs();
    const cutoff = now - this.windowMs;
    const list = (this.events.get(key) ?? []).filter(timestamp => timestamp > cutoff);
    if (list.length >= this.limit) {
      this.events.set(key, list);
      return false;
    }
    list.push(now);
    this.events.set(key, list);
    if (this.events.size > 5000) {
      for (const [entryKey, timestamps] of this.events) {
        if (timestamps.length === 0 || timestamps[timestamps.length - 1] <= cutoff) this.events.delete(entryKey);
      }
    }
    return true;
  }
}

/**
 * Build an HTTP handler and an owned Node server around a database opened with openDatabase().
 * Tests use port 0; production reads HOST/PORT from the environment.
 */
export function createSyncServer({ db, host = '127.0.0.1', port = 0, now = () => new Date().toISOString(), nowMs = () => Date.now(), rateLimitPerMinute = 120 } = {}) {
  if (!db) throw new Error('db is required');
  const limiter = new SlidingWindowLimiter(rateLimitPerMinute, 60_000, nowMs);

  const handler = async (req, res) => {
    try {
      const url = new URL(req.url ?? '/', 'http://sync.local');
      if (url.pathname === HEALTH_PATH) {
        if (req.method !== 'GET' && req.method !== 'HEAD') throw new RequestError(405, 'method_not_allowed');
        sendJson(res, 200, { ok: true, service: 'dsh-notebook-sync', protocol: PROTOCOL_VERSION });
        return;
      }
      if (url.pathname !== SYNC_PATH) throw new RequestError(404, 'not_found');
      if (req.method !== 'POST') throw new RequestError(405, 'method_not_allowed');
      const token = bearerToken(req);
      const device = authenticate(db, token);
      if (!device) throw new RequestError(401, 'unauthorized');
      if (!limiter.allow(device.deviceId)) {
        throw new RequestError(429, 'rate_limited');
      }
      const raw = await readJson(req);
      const request = validateSyncRequest(raw, now());
      if (request === null) throw new RequestError(400, 'invalid_request');
      const result = processSync(db, device, request.cursor, request.operations, now);
      sendJson(res, 200, { ok: true, protocolVersion: PROTOCOL_VERSION, serverTime: now(), ...result });
    } catch (error) {
      if (error instanceof RequestError) {
        const headers = error.status === 429 ? { 'Retry-After': '10' } : {};
        sendJson(res, error.status, { ok: false, error: { code: error.code } }, headers);
        return;
      }
      console.error('[dsh-notebook-sync] request failed:', error instanceof Error ? error.message : 'unknown error');
      sendJson(res, 500, { ok: false, error: { code: 'server_error' } });
    }
  };

  const server = http.createServer((req, res) => { void handler(req, res); });
  server.requestTimeout = 20_000;
  server.headersTimeout = 15_000;
  server.keepAliveTimeout = 5_000;
  return server;
}

export async function listenSyncServer(options) {
  const server = createSyncServer(options);
  await new Promise((resolve, reject) => {
    const onError = error => { server.off('listening', onListening); reject(error); };
    const onListening = () => { server.off('error', onError); resolve(); };
    server.once('error', onError);
    server.once('listening', onListening);
    server.listen(options.port ?? 0, options.host ?? '127.0.0.1');
  });
  const address = server.address();
  const host = options.host ?? '127.0.0.1';
  const port = typeof address === 'object' && address ? address.port : options.port;
  const urlHost = host.includes(':') ? `[${host}]` : host;
  return {
    server,
    url: `http://${urlHost}:${port}`,
    port,
    close: () => new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve())),
  };
}
