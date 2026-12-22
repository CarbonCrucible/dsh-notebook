import os from 'node:os';
import path from 'node:path';
import { API_PREFIX, LIMITS } from '../shared/protocol.js';
import { NotebookService, ServiceError } from './service.js';
import { LocalStore } from './store.js';

export const inject = ['webServer', 'credentials'];

const TOKEN_RECORD_KEY = 'dsh-notebook/sync-token';

class DshCredentialTokenStore {
  constructor(credentials) {
    this.credentials = credentials;
  }

  async get() {
    const record = await this.credentials.readRecord(TOKEN_RECORD_KEY);
    if (!record) return null;
    if (record.kind === 'api-key' && typeof record.key === 'string') return record.key;
    if (record.kind === 'grant' && typeof record.payload?.token === 'string') return record.payload.token;
    return null;
  }

  async set(token) {
    await this.credentials.modifyRecord(TOKEN_RECORD_KEY, async () => ({ kind: 'api-key', key: token }));
  }

  async clear() {
    await this.credentials.deleteRecord(TOKEN_RECORD_KEY);
  }
}

class HttpError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

function resolveDataDir(config) {
  if (typeof config?.dataDir === 'string' && config.dataDir.trim().length > 0) {
    return path.resolve(config.dataDir.trim());
  }
  if (typeof process.env.DSH_NOTEBOOK_DATA_DIR === 'string' && process.env.DSH_NOTEBOOK_DATA_DIR.trim().length > 0) {
    return path.resolve(process.env.DSH_NOTEBOOK_DATA_DIR.trim());
  }
  if (typeof process.env.DSH_PROFILE_DIR === 'string' && process.env.DSH_PROFILE_DIR.trim().length > 0) {
    return path.join(process.env.DSH_PROFILE_DIR, 'data', 'dsh-notebook');
  }
  return path.join(os.homedir(), '.dsh', 'notebook');
}

function sendJson(res, status, payload) {
  if (res.headersSent || res.destroyed) return;
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(body);
}

function readJson(req) {
  const contentType = String(req.headers['content-type'] ?? '').split(';')[0].trim().toLowerCase();
  if (contentType !== 'application/json') return Promise.reject(new HttpError(415, 'unsupported_media_type'));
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
        fail(new HttpError(413, 'payload_too_large'));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (settled) return;
      settled = true;
      if (size === 0) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new HttpError(400, 'invalid_json'));
      }
    });
    req.on('aborted', () => fail(new HttpError(400, 'request_aborted')));
    req.on('error', () => fail(new HttpError(400, 'request_error')));
  });
}

function requireWriteRequest(req) {
  if (req.headers['x-dsh-notebook-request'] !== '1') throw new HttpError(403, 'request_header_required');
}

function serviceErrorStatus(code) {
  if (code === 'task_not_found') return 404;
  if (code === 'conflict_unresolved') return 409;
  return 400;
}

function createHandler(service) {
  return async (req, res, peer) => {
    try {
      if (!peer || peer.principal?.kind !== 'owner') throw new HttpError(403, 'forbidden');
      const pathname = new URL(req.url ?? '/', 'http://notebook.local').pathname;
      const suffix = pathname.startsWith(API_PREFIX) ? pathname.slice(API_PREFIX.length) || '/' : '';
      const method = req.method ?? 'GET';

      if (method === 'GET' && suffix === '/state') {
        sendJson(res, 200, { ok: true, state: service.getPublicState() });
        return;
      }

      if (method === 'POST') {
        requireWriteRequest(req);
        if (suffix === '/tasks') {
          const input = await readJson(req);
          const state = await service.addTask(input);
          sendJson(res, 201, { ok: true, state });
          return;
        }
        if (suffix === '/settings') {
          const input = await readJson(req);
          const state = await service.updateSettings(input);
          sendJson(res, 200, { ok: true, state });
          return;
        }
        if (suffix === '/sync') {
          const state = await service.syncNow();
          sendJson(res, 200, { ok: true, state });
          return;
        }
        const editMatch = /^\/tasks\/([^/]+)\/edit$/.exec(suffix);
        if (editMatch) {
          const input = await readJson(req);
          const taskId = decodeURIComponent(editMatch[1]);
          const state = await service.updateTask(taskId, input);
          sendJson(res, 200, { ok: true, state });
          return;
        }
        const colorMatch = /^\/tasks\/([^/]+)\/color$/.exec(suffix);
        if (colorMatch) {
          const input = await readJson(req);
          const taskId = decodeURIComponent(colorMatch[1]);
          const state = await service.setTaskColor(taskId, input.color);
          sendJson(res, 200, { ok: true, state });
          return;
        }
        const completionMatch = /^\/tasks\/([^/]+)\/completion$/.exec(suffix);
        if (completionMatch) {
          const input = await readJson(req);
          const taskId = decodeURIComponent(completionMatch[1]);
          const state = await service.setTaskCompletion(taskId, input.completed);
          sendJson(res, 200, { ok: true, state });
          return;
        }
        const conflictMatch = /^\/conflicts\/([^/]+)\/resolve$/.exec(suffix);
        if (conflictMatch) {
          const input = await readJson(req);
          const taskId = decodeURIComponent(conflictMatch[1]);
          const state = await service.resolveConflict(taskId, input.choice);
          sendJson(res, 200, { ok: true, state });
          return;
        }
      }

      if (method === 'DELETE') {
        requireWriteRequest(req);
        const taskMatch = /^\/tasks\/([^/]+)$/.exec(suffix);
        if (taskMatch) {
          const taskId = decodeURIComponent(taskMatch[1]);
          const state = await service.deleteTask(taskId);
          sendJson(res, 200, { ok: true, state });
          return;
        }
      }

      if (suffix === '/state' || suffix === '/tasks' || suffix === '/settings' || suffix === '/sync' || /^\/conflicts\/.+\/resolve$/.test(suffix) || /^\/tasks\/.+\/(color|edit|completion)$/.test(suffix)) {
        throw new HttpError(405, 'method_not_allowed');
      }
      throw new HttpError(404, 'not_found');
    } catch (error) {
      if (error instanceof ServiceError) {
        sendJson(res, serviceErrorStatus(error.code), { ok: false, error: { code: error.code } });
        return;
      }
      if (error instanceof HttpError) {
        sendJson(res, error.status, { ok: false, error: { code: error.code } });
        return;
      }
      console.error('[dsh-notebook] request failed:', error instanceof Error ? error.message : 'unknown error');
      sendJson(res, 500, { ok: false, error: { code: 'internal_error' } });
    }
  };
}

export async function apply(ctx, config = {}) {
  const dataDir = resolveDataDir(config);
  const store = new LocalStore({ dataDir });
  await store.open();
  const tokenStore = new DshCredentialTokenStore(ctx.credentials);
  const service = new NotebookService({ store, tokenStore });
  const handler = createHandler(service);

  ctx.effect(() => {
    const disposeRoute = ctx.webServer.register({
      kind: 'prefix',
      path: API_PREFIX,
      auth: 'required',
      handler,
    });
    return () => {
      disposeRoute();
      service.dispose();
    };
  }, 'dsh-notebook: routes and timers');

  await service.init();
}
