import { randomUUID } from 'node:crypto';
import {
  AUTO_TONE_COUNT,
  HEALTH_PATH,
  LIMITS,
  PROTOCOL_VERSION,
  buildSyncUrl,
  isIsoTimestamp,
  isTaskColor,
  isValidDeviceToken,
  isServerTask,
  validateServerUrl,
  validateTaskFields,
} from '../shared/protocol.js';
import { openSshTunnel, TunnelFailure } from './ssh-tunnel.js';
import { defaultTunnelSettings } from './store.js';

const MAX_OPS = LIMITS.operationsPerSync;

function normalizeTunnelSettings(raw) {
  if (!isRecord(raw)) return { ok: false, code: 'invalid_tunnel' };
  const enabled = raw.enabled === true;
  const target = typeof raw.target === 'string' ? raw.target.trim() : '';
  const identityFile = typeof raw.identityFile === 'string' ? raw.identityFile.trim() : '';
  const port = raw.port === undefined ? 22 : raw.port;
  const remotePort = raw.remotePort === undefined ? 18080 : raw.remotePort;
  if (!Number.isInteger(port) || port < 1 || port > 65535
    || !Number.isInteger(remotePort) || remotePort < 1 || remotePort > 65535) {
    return { ok: false, code: 'invalid_tunnel' };
  }
  if (target.length > 255 || (target && (!/^(?!-)[A-Za-z0-9._@:\-]+$/.test(target)))
    || identityFile.length > 1024 || /[\u0000\r\n]/.test(identityFile)) {
    return { ok: false, code: 'invalid_tunnel_target' };
  }
  if (enabled && target.length === 0) return { ok: false, code: 'tunnel_target_required' };
  return { ok: true, value: { enabled, target, port, identityFile, remotePort } };
}

function loopbackTunnelPort(serverUrl) {
  try {
    const url = new URL(serverUrl);
    const host = url.hostname.toLowerCase();
    const loopback = host === 'localhost' || host === '[::1]' || host === '::1' || /^127(?:\.\d{1,3}){3}$/.test(host);
    if (url.protocol !== 'http:' || !loopback) return null;
    return url.port ? Number(url.port) : 80;
  } catch {
    return null;
  }
}

function fallbackAutoTone(taskId) {
  let hash = 2166136261;
  for (let index = 0; index < taskId.length; index += 1) {
    hash ^= taskId.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % AUTO_TONE_COUNT;
}

function effectiveAutoTone(task) {
  return Number.isInteger(task.autoTone) && task.autoTone >= 0 && task.autoTone < AUTO_TONE_COUNT
    ? task.autoTone
    : fallbackAutoTone(task.id);
}

export class ServiceError extends Error {
  constructor(code) {
    super(code);
    this.name = 'ServiceError';
    this.code = code;
  }
}

class SyncFailure extends Error {
  constructor(code) {
    super(code);
    this.name = 'SyncFailure';
    this.code = code;
  }
}

function fromServerTask(serverTask) {
  return {
    id: serverTask.id,
    title: serverTask.title,
    startDate: serverTask.startDate,
    endDate: serverTask.endDate,
    startTime: serverTask.startTime ?? null,
    endTime: serverTask.endTime ?? null,
    completedAt: serverTask.completedAt ?? null,
    createdAt: serverTask.createdAt,
    updatedAt: serverTask.updatedAt,
    deletedAt: serverTask.deletedAt,
    color: serverTask.color ?? null,
    autoTone: serverTask.autoTone ?? null,
    version: serverTask.version,
    dirty: false,
    pendingOp: null,
    conflict: null,
  };
}

function toPublicTask(task) {
  return {
    id: task.id,
    title: task.title,
    startDate: task.startDate,
    endDate: task.endDate,
    startTime: task.startTime ?? null,
    endTime: task.endTime ?? null,
    completedAt: task.completedAt ?? null,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
    color: task.color ?? null,
    autoTone: task.autoTone ?? null,
    hasConflict: task.conflict !== null,
  };
}

function publicServerTask(task) {
  if (!task) return null;
  return {
    title: task.title,
    startDate: task.startDate,
    endDate: task.endDate,
    startTime: task.startTime ?? null,
    endTime: task.endTime ?? null,
    completedAt: task.completedAt ?? null,
    deletedAt: task.deletedAt,
    color: task.color ?? null,
    autoTone: task.autoTone ?? null,
  };
}

function compareTasks(a, b) {
  return a.startDate.localeCompare(b.startDate)
    || (a.startTime ?? '').localeCompare(b.startTime ?? '')
    || a.createdAt.localeCompare(b.createdAt)
    || a.id.localeCompare(b.id);
}

function comparePendingTasks(a, b) {
  return a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id);
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validateSyncResponse(body) {
  if (!isRecord(body) || body.ok !== true) throw new SyncFailure('invalid_response');
  const { cursor, receipts, changes } = body;
  if (!Number.isInteger(cursor) || cursor < 0) throw new SyncFailure('invalid_response');
  if (!Array.isArray(receipts) || !Array.isArray(changes)) throw new SyncFailure('invalid_response');
  for (const receipt of receipts) {
    if (!isRecord(receipt) || typeof receipt.opId !== 'string') throw new SyncFailure('invalid_response');
    if (receipt.status === 'accepted') {
      if (!Number.isInteger(receipt.version) || receipt.version < 0) throw new SyncFailure('invalid_response');
    } else if (receipt.status === 'conflict') {
      if (typeof receipt.reason !== 'string') throw new SyncFailure('invalid_response');
      if (receipt.current !== null && receipt.current !== undefined && !isServerTask(receipt.current)) {
        throw new SyncFailure('invalid_response');
      }
      if (receipt.current === undefined) throw new SyncFailure('invalid_response');
    } else {
      throw new SyncFailure('invalid_response');
    }
  }
  for (const change of changes) {
    if (!isServerTask(change)) throw new SyncFailure('invalid_response');
  }
}

/**
 * The notebook's single business-operation surface. UI routes, the retry timer and
 * tests all call the same methods; no persistence or sync logic lives in the page.
 */
export class NotebookService {
  constructor({
    store,
    tokenStore,
    fetchImpl = (...args) => globalThis.fetch(...args),
    now = () => new Date().toISOString(),
    autoSync = true,
    syncDebounceMs = 900,
    syncTimeoutMs = 10_000,
    tunnelFactory = options => openSshTunnel(options),
    tunnelReadyTimeoutMs = 15_000,
  }) {
    this.store = store;
    this.tokenStore = tokenStore;
    this.fetchImpl = fetchImpl;
    this.now = now;
    this.autoSync = autoSync;
    this.syncDebounceMs = syncDebounceMs;
    this.syncTimeoutMs = syncTimeoutMs;
    this.tunnelFactory = tunnelFactory;
    this.tunnelReadyTimeoutMs = tunnelReadyTimeoutMs;
    this._tokenConfigured = false;
    this._syncing = false;
    this._syncPromise = null;
    this._timer = null;
    this._disposed = false;
    this._epoch = 0;
    this._tunnelPhase = 'idle';
    this._activeTunnel = null;
    this._lastSyncSummary = null;
  }

  async init() {
    const token = await this.tokenStore.get();
    this._tokenConfigured = typeof token === 'string' && token.length > 0;
    if (this.autoSync && this._isConfigured()) this.scheduleSync(this.syncDebounceMs);
    return this.getPublicState();
  }

  dispose() {
    this._disposed = true;
    if (this._timer !== null) {
      clearTimeout(this._timer);
      this._timer = null;
    }
    try { void this._activeTunnel?.close(); } catch { /* best effort on unload */ }
  }

  _isConfigured() {
    const state = this.store.read();
    return state.serverUrl.length > 0 && this._tokenConfigured;
  }

  getPublicState() {
    const state = this.store.read();
    const live = Object.values(state.tasks).filter(task => task.deletedAt === null);
    const conflicts = Object.values(state.tasks)
      .filter(task => task.conflict !== null)
      .map(task => ({
        taskId: task.id,
        action: task.conflict.pendingKind ?? task.pendingOp?.kind ?? (task.deletedAt ? 'delete' : 'put'),
        title: task.conflict.localTitle ?? task.pendingOp?.data?.title ?? task.title,
        startDate: task.conflict.localStartDate ?? task.pendingOp?.data?.startDate ?? task.startDate,
        endDate: task.conflict.localEndDate ?? task.pendingOp?.data?.endDate ?? task.endDate,
        startTime: task.conflict.localStartTime ?? task.pendingOp?.data?.startTime ?? task.startTime ?? null,
        endTime: task.conflict.localEndTime ?? task.pendingOp?.data?.endTime ?? task.endTime ?? null,
        completedAt: task.conflict.localCompletedAt ?? task.pendingOp?.data?.completedAt ?? task.completedAt ?? null,
        serverTask: publicServerTask(task.conflict.current),
        reason: task.conflict.reason,
      }))
      .sort((a, b) => a.taskId.localeCompare(b.taskId));
    const pendingCount = Object.values(state.tasks).filter(task => task.pendingOp !== null || task.dirty).length;
    return {
      tasks: live.map(toPublicTask).sort(compareTasks),
      sync: {
        configured: this._isConfigured(),
        tokenConfigured: this._tokenConfigured,
        serverUrl: state.serverUrl,
        syncing: this._syncing,
        direction: 'two-way-local-first',
        transport: state.tunnel.enabled ? 'ssh-tunnel' : 'direct',
        tunnelPhase: this._tunnelPhase,
        tunnel: { ...state.tunnel },
        lastSummary: this._lastSyncSummary,
        pendingCount,
        lastSyncAt: state.lastSyncAt,
        lastSyncError: state.lastSyncError,
        conflicts,
      },
      deviceId: state.deviceId,
    };
  }

  scheduleSync(delay = this.syncDebounceMs) {
    if (!this.autoSync || this._disposed) return;
    if (this._timer !== null) clearTimeout(this._timer);
    this._timer = setTimeout(() => {
      this._timer = null;
      void this.syncNow().catch(() => {});
    }, Math.max(0, delay));
    this._timer.unref?.();
  }

  async addTask(input) {
    const checked = validateTaskFields(input);
    if (!checked.ok) throw new ServiceError(checked.code);
    const state = this.store.read();
    const now = this.now();
    const usage = Array(AUTO_TONE_COUNT).fill(0);
    for (const existing of Object.values(state.tasks)) {
      if (existing.deletedAt === null && (existing.color ?? null) === null) {
        usage[effectiveAutoTone(existing)] += 1;
      }
    }
    let autoTone = 0;
    for (let index = 1; index < AUTO_TONE_COUNT; index += 1) {
      if (usage[index] < usage[autoTone]) autoTone = index;
    }
    const task = {
      id: randomUUID(),
      title: checked.value.title,
      startDate: checked.value.startDate,
      endDate: checked.value.endDate,
      startTime: checked.value.startTime,
      endTime: checked.value.endTime,
      completedAt: null,
      color: null,
      autoTone,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
      version: 0,
      dirty: true,
      pendingOp: null,
      conflict: null,
    };
    state.tasks[task.id] = task;
    await this.store.persist();
    this.scheduleSync();
    return this.getPublicState();
  }

  async deleteTask(id) {
    if (typeof id !== 'string') throw new ServiceError('task_not_found');
    const state = this.store.read();
    const task = state.tasks[id];
    if (!task || task.deletedAt !== null) throw new ServiceError('task_not_found');
    if (task.conflict !== null) throw new ServiceError('conflict_unresolved');
    const now = this.now();
    task.deletedAt = now;
    task.updatedAt = now;
    task.dirty = true;
    // A pending/in-flight operation keeps its immutable snapshot; the delete becomes the next operation.
    await this.store.persist();
    this.scheduleSync();
    return this.getPublicState();
  }

  async updateTask(id, input) {
    if (typeof id !== 'string') throw new ServiceError('task_not_found');
    const checked = validateTaskFields(input);
    if (!checked.ok) throw new ServiceError(checked.code);
    const state = this.store.read();
    const task = state.tasks[id];
    if (!task || task.deletedAt !== null) throw new ServiceError('task_not_found');
    if (task.conflict !== null) throw new ServiceError('conflict_unresolved');
    const { title, startDate, endDate, startTime, endTime } = checked.value;
    if (task.title === title && task.startDate === startDate && task.endDate === endDate
      && (task.startTime ?? null) === startTime && (task.endTime ?? null) === endTime) {
      return this.getPublicState();
    }
    task.title = title;
    task.startDate = startDate;
    task.endDate = endDate;
    task.startTime = startTime;
    task.endTime = endTime;
    task.updatedAt = this.now();
    task.dirty = true;
    // A pending/in-flight snapshot stays immutable; the edit becomes the next versioned operation.
    await this.store.persist();
    this.scheduleSync();
    return this.getPublicState();
  }

  async setTaskColor(id, color) {
    if (typeof id !== 'string') throw new ServiceError('task_not_found');
    if (!isTaskColor(color)) throw new ServiceError('invalid_color');
    const normalized = typeof color === 'string' ? color.toLowerCase() : color;
    const state = this.store.read();
    const task = state.tasks[id];
    if (!task || task.deletedAt !== null) throw new ServiceError('task_not_found');
    if (task.conflict !== null) throw new ServiceError('conflict_unresolved');
    if ((task.color ?? null) === normalized) return this.getPublicState();
    task.color = normalized;
    task.updatedAt = this.now();
    task.dirty = true;
    await this.store.persist();
    this.scheduleSync();
    return this.getPublicState();
  }

  async setTaskCompletion(id, completed) {
    if (typeof id !== 'string') throw new ServiceError('task_not_found');
    if (typeof completed !== 'boolean') throw new ServiceError('invalid_completion');
    const state = this.store.read();
    const task = state.tasks[id];
    if (!task || task.deletedAt !== null) throw new ServiceError('task_not_found');
    if (task.conflict !== null) throw new ServiceError('conflict_unresolved');
    const current = task.completedAt ?? null;
    if ((current !== null) === completed) return this.getPublicState();
    const now = this.now();
    task.completedAt = completed ? now : null;
    task.updatedAt = now;
    task.dirty = true;
    await this.store.persist();
    this.scheduleSync();
    return this.getPublicState();
  }

  async updateSettings({ serverUrl, token, clearToken = false, tunnel } = {}) {
    const url = validateServerUrl(serverUrl);
    if (!url.ok) throw new ServiceError(url.code);
    let nextTunnel = null;
    if (tunnel !== undefined) {
      const checkedTunnel = normalizeTunnelSettings(tunnel);
      if (!checkedTunnel.ok) throw new ServiceError(checkedTunnel.code);
      nextTunnel = checkedTunnel.value;
      if (nextTunnel.enabled && loopbackTunnelPort(url.value) === null) {
        throw new ServiceError('tunnel_requires_loopback');
      }
    }
    let nextToken;
    if (clearToken !== true && token !== undefined && token !== null) {
      if (typeof token !== 'string') throw new ServiceError('invalid_token');
      const trimmed = token.trim();
      if (trimmed.length > 0) {
        if (!isValidDeviceToken(trimmed)) throw new ServiceError('invalid_token');
        nextToken = trimmed;
      }
    }

    const state = this.store.read();
    if (nextTunnel === null && state.tunnel.enabled && url.value !== state.serverUrl && loopbackTunnelPort(url.value) === null) {
      throw new ServiceError('tunnel_requires_loopback');
    }
    let configChanged = false;
    if (url.value !== state.serverUrl) {
      state.serverUrl = url.value;
      state.cursor = 0;
      state.lastSyncAt = null;
      state.lastSyncError = null;
      for (const [id, task] of Object.entries(state.tasks)) {
        if (task.deletedAt !== null) {
          // Tombstones belong to the previous server; the new server never knew those rows.
          delete state.tasks[id];
          continue;
        }
        // Re-publish all current live tasks to the newly selected server under new local operations.
        task.version = 0;
        task.pendingOp = null;
        task.conflict = null;
        task.dirty = true;
      }
      configChanged = true;
    }

    if (clearToken === true) {
      await this.tokenStore.clear();
      this._tokenConfigured = false;
      configChanged = true;
    } else if (nextToken !== undefined) {
      await this.tokenStore.set(nextToken);
      this._tokenConfigured = true;
      configChanged = true;
    }
    if (nextTunnel !== null && JSON.stringify(nextTunnel) !== JSON.stringify(state.tunnel)) {
      state.tunnel = nextTunnel;
      configChanged = true;
    }

    if (configChanged) this._epoch += 1;
    await this.store.persist();
    if (this._isConfigured()) this.scheduleSync(60);
    return this.getPublicState();
  }

  async resolveConflict(taskId, choice) {
    if (choice !== 'local' && choice !== 'server') throw new ServiceError('invalid_choice');
    const state = this.store.read();
    const task = state.tasks[taskId];
    if (!task) throw new ServiceError('task_not_found');
    if (task.conflict === null) throw new ServiceError('task_not_found');
    if (choice === 'server') {
      if (task.conflict.current === null) delete state.tasks[taskId];
      else state.tasks[taskId] = fromServerTask(task.conflict.current);
    } else {
      const serverVersion = task.conflict.current?.version ?? 0;
      task.version = serverVersion;
      task.conflict = null;
      task.pendingOp = null;
      task.dirty = true;
      this._epoch += 1;
    }
    await this.store.persist();
    if (choice === 'local') this.scheduleSync(60);
    return this.getPublicState();
  }

  async syncNow() {
    if (this._disposed) return this.getPublicState();
    if (this._syncPromise !== null) return this._syncPromise;
    if (!this._isConfigured()) return this.getPublicState();
    this._syncing = true;
    this._lastSyncSummary = null;
    const run = (async () => {
      let result;
      try {
        result = await this._runSync();
      } finally {
        this._syncing = false;
        this._syncPromise = null;
      }
      // _runSync snapshots its return value just before this cleanup; report the settled state.
      if (result?.sync) {
        result.sync.syncing = false;
        result.sync.tunnelPhase = this._tunnelPhase;
        result.sync.lastSummary = this._lastSyncSummary;
      }
      return result;
    })();
    this._syncPromise = run;
    return run;
  }

  async _runSync() {
    const token = await this.tokenStore.get();
    if (typeof token !== 'string' || token.length === 0) {
      this._tokenConfigured = false;
      return this.getPublicState();
    }
    this._tokenConfigured = true;
    const state = this.store.read();
    if (state.serverUrl.length === 0) return this.getPublicState();
    const epoch = this._epoch;
    let tunnelHandle = null;
    if (state.tunnel.enabled) {
      const localPort = loopbackTunnelPort(state.serverUrl);
      if (localPort === null) {
        state.lastSyncError = { code: 'tunnel_requires_loopback', at: this.now() };
        await this.store.persist().catch(() => {});
        return this.getPublicState();
      }
      this._tunnelPhase = 'opening';
      try {
        tunnelHandle = await this.tunnelFactory({
          target: state.tunnel.target,
          sshPort: state.tunnel.port,
          identityFile: state.tunnel.identityFile,
          localPort,
          remotePort: state.tunnel.remotePort,
          readyTimeoutMs: this.tunnelReadyTimeoutMs,
        });
        if (!tunnelHandle || typeof tunnelHandle.close !== 'function') throw new TunnelFailure('tunnel_start_failed');
      } catch (error) {
        this._tunnelPhase = 'idle';
        const code = error instanceof TunnelFailure ? error.code : (typeof error?.code === 'string' && /^(ssh_|tunnel_)/.test(error.code) ? error.code : 'tunnel_start_failed');
        state.lastSyncError = { code, at: this.now() };
        await this.store.persist().catch(() => {});
        return this.getPublicState();
      }
      this._activeTunnel = tunnelHandle;
      this._tunnelPhase = 'ready';
    }

    // Freeze each unsent local intent into an immutable operation snapshot before any network I/O.
    let prepared = false;
    for (const task of Object.values(state.tasks)) {
      if (task.dirty && task.pendingOp === null && task.conflict === null) {
        task.pendingOp = task.deletedAt !== null
          ? { opId: randomUUID(), kind: 'delete', baseVersion: task.version }
          : {
              opId: randomUUID(),
              kind: 'put',
              baseVersion: task.version,
              data: {
                title: task.title,
                startDate: task.startDate,
                endDate: task.endDate,
                startTime: task.startTime ?? null,
                endTime: task.endTime ?? null,
                completedAt: task.completedAt ?? null,
                color: task.color ?? null,
                autoTone: task.autoTone ?? null,
                createdAt: task.createdAt,
              },
            };
        task.dirty = false;
        prepared = true;
      }
    }
    if (prepared) await this.store.persist();

    const pendingTasks = Object.values(state.tasks)
      .filter(task => task.pendingOp !== null && task.conflict === null)
      .sort(comparePendingTasks);
    const batch = pendingTasks.slice(0, MAX_OPS);
    const operations = batch.map(task => {
      const op = task.pendingOp;
      if (op.kind === 'delete') return { opId: op.opId, taskId: task.id, kind: 'delete', baseVersion: op.baseVersion };
      return { opId: op.opId, taskId: task.id, kind: 'put', baseVersion: op.baseVersion, data: op.data };
    });
    const requestBody = { deviceId: state.deviceId, cursor: state.cursor, operations };

    try {
      try {
      let uploaded = 0;
      let downloaded = 0;
      let conflicts = 0;
      const acceptedIds = new Set();
      const needsTimedProtocol = Object.values(state.tasks).some(task =>
        (task.deletedAt === null && ((task.startTime ?? null) !== null || (task.endTime ?? null) !== null))
        || (task.deletedAt === null && (task.completedAt ?? null) !== null)
        || (task.pendingOp?.kind === 'put' && ((task.pendingOp.data?.startTime ?? null) !== null || (task.pendingOp.data?.endTime ?? null) !== null || Object.prototype.hasOwnProperty.call(task.pendingOp.data ?? {}, 'completedAt'))));
      if (needsTimedProtocol) {
        // Protocol 1 servers silently discard startTime/endTime. Never send a timed task until the
        // server has confirmed it understands those fields, otherwise its echo would erase them.
        let healthResponse;
        try {
          healthResponse = await this.fetchImpl(`${state.serverUrl.replace(/\/+$/, '')}${HEALTH_PATH}`, {
            method: 'GET',
            headers: { Accept: 'application/json' },
            signal: AbortSignal.timeout(this.syncTimeoutMs),
          });
        } catch (error) {
          if (error?.name === 'TimeoutError' || error?.name === 'AbortError') throw new SyncFailure('timeout');
          throw new SyncFailure('network_error');
        }
        let health = null;
        try { health = await healthResponse.json(); } catch { /* reported below */ }
        if (!healthResponse.ok || !health || health.ok !== true) throw new SyncFailure('server_error');
        if (health.protocol !== PROTOCOL_VERSION) throw new SyncFailure('server_update_required');
      }
      let response;
      try {
        response = await this.fetchImpl(buildSyncUrl(state.serverUrl), {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(requestBody),
          signal: AbortSignal.timeout(this.syncTimeoutMs),
        });
      } catch (error) {
        if (error?.name === 'TimeoutError' || error?.name === 'AbortError') throw new SyncFailure('timeout');
        throw new SyncFailure('network_error');
      }

      let body;
      try {
        const text = await response.text();
        body = text.length > 0 ? JSON.parse(text) : null;
      } catch {
        throw new SyncFailure('invalid_response');
      }
      if (!response.ok) {
        if (response.status === 401 || response.status === 403) throw new SyncFailure('unauthorized');
        if (response.status === 429) throw new SyncFailure('rate_limited');
        if (response.status === 409 && body?.error?.code === 'cursor_ahead') throw new SyncFailure('cursor_ahead');
        if (body?.error?.code === 'unauthorized') throw new SyncFailure('unauthorized');
        throw new SyncFailure('server_error');
      }
      validateSyncResponse(body);
      if (body.cursor < state.cursor || (typeof body.serverTime === 'string' && !isIsoTimestamp(body.serverTime))) {
        throw new SyncFailure('invalid_response');
      }

      // A settings change while the request was in flight invalidates its target; retry under the new epoch.
      if (epoch !== this._epoch) {
        if (this._isConfigured()) this.scheduleSync(60);
        return this.getPublicState();
      }

      const now = this.now();
      const byOpId = new Map();
      for (const task of Object.values(state.tasks)) {
        if (task.pendingOp !== null) byOpId.set(task.pendingOp.opId, task);
      }

      for (const receipt of body.receipts) {
        const task = byOpId.get(receipt.opId);
        if (!task || task.pendingOp?.opId !== receipt.opId) continue;
        if (receipt.status === 'accepted') {
          uploaded += 1;
          const op = task.pendingOp;
          acceptedIds.add(task.id);
          task.version = receipt.version;
          task.pendingOp = null;
          task.conflict = null;
          if (op.kind === 'delete' && receipt.version === 0 && task.deletedAt !== null && !task.dirty) {
            // The server never knew this locally-created task. Its tombstone can be forgotten safely.
            delete state.tasks[task.id];
          }
        } else if (task.conflict === null) {
          conflicts += 1;
          task.conflict = {
            reason: receipt.reason,
            current: receipt.current ?? null,
            pendingKind: task.pendingOp.kind,
            localTitle: task.pendingOp.data?.title ?? task.title,
            localStartDate: task.pendingOp.data?.startDate ?? task.startDate,
            localEndDate: task.pendingOp.data?.endDate ?? task.endDate,
            localStartTime: task.pendingOp.data?.startTime ?? task.startTime ?? null,
            localEndTime: task.pendingOp.data?.endTime ?? task.endTime ?? null,
            localCompletedAt: task.pendingOp.data?.completedAt ?? task.completedAt ?? null,
            detectedAt: now,
          };
        }
      }

      for (const change of body.changes) {
        const local = state.tasks[change.id];
        if (local && (local.pendingOp !== null || local.dirty || local.conflict !== null)) {
          // Keep the more recent local intent. A version mismatch, if any, surfaces as an explicit conflict.
          continue;
        }
        state.tasks[change.id] = fromServerTask(change);
        if (!acceptedIds.has(change.id)) downloaded += 1;
      }

      state.cursor = body.cursor;
      state.lastSyncAt = typeof body.serverTime === 'string' ? body.serverTime : now;
      state.lastSyncError = null;
      this._lastSyncSummary = { direction: 'two-way-local-first', uploaded, downloaded, conflicts, completedAt: state.lastSyncAt };
      await this.store.persist();

      const remaining = Object.values(state.tasks).some(task => (task.pendingOp !== null || task.dirty) && task.conflict === null);
      if (remaining) this.scheduleSync(40);
      return this.getPublicState();
      } catch (error) {
      const code = error instanceof SyncFailure ? error.code : 'server_error';
      state.lastSyncError = { code, at: this.now() };
      await this.store.persist().catch(() => {});
      return this.getPublicState();
      } finally {
        if (tunnelHandle !== null) {
          this._tunnelPhase = 'closing';
          try {
            await tunnelHandle.close();
          } catch {
            // A tunnel cleanup error must never hide the sync result or the persisted local data.
          } finally {
            if (this._activeTunnel === tunnelHandle) this._activeTunnel = null;
            this._tunnelPhase = 'idle';
          }
        }
      }
    } catch (outerError) {
      if (this._activeTunnel === tunnelHandle) this._activeTunnel = null;
      this._tunnelPhase = 'idle';
      throw outerError;
    }
  }
}
