import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { areValidTaskTimes } from '../shared/protocol.js';

export const LOCAL_SCHEMA_VERSION = 1;

export function defaultTunnelSettings() {
  return { enabled: false, target: '', port: 22, identityFile: '', remotePort: 18080 };
}

function initialDocument(now) {
  return {
    schemaVersion: LOCAL_SCHEMA_VERSION,
    deviceId: randomUUID(),
    serverUrl: '',
    cursor: 0,
    tasks: {},
    lastSyncAt: null,
    lastSyncError: null,
    tunnel: defaultTunnelSettings(),
    createdAt: now,
  };
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function assertLoadedDocument(doc) {
  if (!isObject(doc)) throw new Error('local data is not an object');
  if (doc.schemaVersion !== LOCAL_SCHEMA_VERSION) throw new Error(`unsupported local schema version: ${String(doc.schemaVersion)}`);
  if (typeof doc.deviceId !== 'string' || doc.deviceId.length === 0) throw new Error('local deviceId is missing');
  if (typeof doc.serverUrl !== 'string') throw new Error('local serverUrl is invalid');
  if (!Number.isInteger(doc.cursor) || doc.cursor < 0) throw new Error('local cursor is invalid');
  if (!isObject(doc.tasks)) throw new Error('local tasks map is invalid');
  if (doc.lastSyncAt !== null && typeof doc.lastSyncAt !== 'string') throw new Error('local lastSyncAt is invalid');
  if (doc.lastSyncError !== null && !isObject(doc.lastSyncError)) throw new Error('local lastSyncError is invalid');
  if (doc.tunnel === undefined) doc.tunnel = defaultTunnelSettings();
  const tunnel = doc.tunnel;
  if (!isObject(tunnel) || typeof tunnel.enabled !== 'boolean' || typeof tunnel.target !== 'string'
    || typeof tunnel.identityFile !== 'string'
    || !Number.isInteger(tunnel.port) || tunnel.port < 1 || tunnel.port > 65535
    || !Number.isInteger(tunnel.remotePort) || tunnel.remotePort < 1 || tunnel.remotePort > 65535) {
    throw new Error('local tunnel settings are invalid');
  }
  for (const task of Object.values(doc.tasks)) {
    if (!isObject(task) || typeof task.id !== 'string' || task.id.length === 0) throw new Error('local task is invalid');
    if (typeof task.title !== 'string' || typeof task.startDate !== 'string' || typeof task.endDate !== 'string') {
      throw new Error('local task fields are invalid');
    }
    // Documents written before manual colors existed have no color property: they mean automatic.
    if (task.color === undefined) task.color = null;
    if (typeof task.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(task.color)) {
      task.color = task.color.toLowerCase();
    } else if (task.color !== null && !(Number.isInteger(task.color) && task.color >= 0 && task.color < 4)) {
      throw new Error('local task color is invalid');
    }
    if (task.autoTone === undefined) task.autoTone = null;
    if (task.autoTone !== null && !(Number.isInteger(task.autoTone) && task.autoTone >= 0 && task.autoTone < 8)) {
      throw new Error('local task autoTone is invalid');
    }
    // Documents written before timed tasks existed are all-day, not invalid.
    if (task.startTime === undefined) task.startTime = null;
    if (task.endTime === undefined) task.endTime = null;
    if (!areValidTaskTimes(task.startTime, task.endTime, task.startDate, task.endDate)) {
      throw new Error('local task time is invalid');
    }
    if (task.completedAt === undefined) task.completedAt = null;
    if (task.completedAt !== null && typeof task.completedAt !== 'string') throw new Error('local task completion is invalid');
    if (task.deletedAt !== null && typeof task.deletedAt !== 'string') throw new Error('local tombstone is invalid');
    if (!Number.isInteger(task.version) || task.version < 0) throw new Error('local task version is invalid');
    if (typeof task.dirty !== 'boolean') throw new Error('local task dirty flag is invalid');
    if (task.pendingOp !== null && !isObject(task.pendingOp)) throw new Error('local pending operation is invalid');
    if (task.conflict !== null && !isObject(task.conflict)) throw new Error('local conflict is invalid');
  }
  return doc;
}

/**
 * Durable host-side local document. The in-memory object is authoritative while the
 * plugin lives; every batch of changes is published as one atomically replaced JSON file.
 */
export class LocalStore {
  constructor({ dataDir, now = () => new Date().toISOString() }) {
    if (typeof dataDir !== 'string' || dataDir.length === 0) throw new Error('dataDir is required');
    this.dataDir = path.resolve(dataDir);
    this.file = path.join(this.dataDir, 'notebook.json');
    this.now = now;
    this.state = null;
    this._chain = Promise.resolve();
    this._sequence = 0;
  }

  async open() {
    await fs.mkdir(this.dataDir, { recursive: true, mode: 0o700 });
    try {
      const raw = await fs.readFile(this.file, 'utf8');
      this.state = assertLoadedDocument(JSON.parse(raw));
    } catch (error) {
      if (error && error.code === 'ENOENT') {
        this.state = initialDocument(this.now());
        await this.persist();
        return this.state;
      }
      const wrapped = new Error(`无法读取记事簿本机数据（${this.file}）：${error instanceof Error ? error.message : String(error)}`);
      wrapped.code = 'local_data_invalid';
      throw wrapped;
    }
    return this.state;
  }

  read() {
    if (this.state === null) throw new Error('local store is not open');
    return this.state;
  }

  persist() {
    if (this.state === null) return Promise.reject(new Error('local store is not open'));
    const serialized = `${JSON.stringify(this.state, null, 2)}\n`;
    const run = this._chain.then(() => this._writeAtomic(serialized));
    // Keep the chain usable after a failed write while returning the original rejection to this caller.
    this._chain = run.then(() => undefined, () => undefined);
    return run;
  }

  async flush() {
    await this._chain;
  }

  async _writeAtomic(serialized) {
    const temp = path.join(this.dataDir, `.notebook.${process.pid}.${++this._sequence}.tmp`);
    let handle;
    try {
      handle = await fs.open(temp, 'w', 0o600);
      await handle.writeFile(serialized, 'utf8');
      await handle.sync();
      await handle.close();
      handle = undefined;
      await fs.rename(temp, this.file);
    } catch (error) {
      if (handle) await handle.close().catch(() => {});
      await fs.unlink(temp).catch(() => {});
      throw error;
    }
  }
}
