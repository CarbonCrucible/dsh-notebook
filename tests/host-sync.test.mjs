import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { SYNC_PATH } from '../shared/protocol.js';
import { NotebookService, ServiceError } from '../host/service.js';
import { LocalStore } from '../host/store.js';
import { listenSyncServer } from '../server/app.js';
import { issueToken, openDatabase } from '../server/db.js';

const TASK_A = '11111111-1111-4111-8111-111111111111';
const TASK_B = '22222222-2222-4222-8222-222222222222';

class MemoryTokenStore {
  constructor(token = null) { this.token = token; }
  async get() { return this.token; }
  async set(token) { this.token = token; }
  async clear() { this.token = null; }
}

async function makeDevice(t, { serverUrl = '', token = null, fetchImpl, dataDir, tunnelFactory } = {}) {
  const dir = dataDir ?? await mkdtemp(path.join(os.tmpdir(), 'dsh-notebook-host-test-'));
  if (!dataDir) t.after(() => rm(dir, { recursive: true, force: true }));
  const store = new LocalStore({ dataDir: dir });
  await store.open();
  const tokenStore = new MemoryTokenStore(token);
  const service = new NotebookService({ store, tokenStore, autoSync: false, ...(fetchImpl ? { fetchImpl } : {}), ...(tunnelFactory ? { tunnelFactory } : {}) });
  await service.init();
  if (serverUrl) await service.updateSettings({ serverUrl });
  return { dir, store, tokenStore, service };
}

async function setupServer(t, options = {}) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'dsh-notebook-sync-test-'));
  const db = openDatabase(path.join(dir, 'notebook.sqlite'));
  const running = await listenSyncServer({ db, port: 0, rateLimitPerMinute: 100_000, ...options });
  t.after(async () => {
    await running.close();
    db.close();
    await rm(dir, { recursive: true, force: true });
  });
  return { db, running, dir };
}

async function rawSync(base, token, body) {
  const response = await fetch(`${base}${SYNC_PATH}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

test('validation trims titles, rejects invalid ranges, and local add/delete persist without a server', async t => {
  const device = await makeDevice(t, { token: 'nbd_unused_but_long_enough_token_value' });
  const { service, store } = device;

  let state = await service.addTask({ title: '  看牙医  ', startDate: '2026-12-22', endDate: '2026-12-22' });
  assert.equal(state.tasks.length, 1);
  assert.equal(state.tasks[0].title, '看牙医');
  assert.equal(state.tasks[0].color, null);
  assert.equal(state.tasks[0].autoTone, 0);
  assert.equal(state.sync.configured, false);
  assert.equal(state.sync.pendingCount, 1);
  const id = state.tasks[0].id;

  await assert.rejects(() => service.addTask({ title: '   ', startDate: '2026-12-22', endDate: '2026-12-22' }), error => error instanceof ServiceError && error.code === 'title_required');
  await assert.rejects(() => service.addTask({ title: 'x'.repeat(201), startDate: '2026-12-22', endDate: '2026-12-22' }), error => error.code === 'title_too_long');
  await assert.rejects(() => service.addTask({ title: '倒序', startDate: '2026-12-23', endDate: '2026-12-22' }), error => error.code === 'date_order');
  await assert.rejects(() => service.addTask({ title: '坏日期', startDate: '2026-02-29', endDate: '2026-02-29' }), error => error.code === 'invalid_date');
  await assert.rejects(() => service.setTaskColor(id, 4), error => error.code === 'invalid_color');
  await assert.rejects(() => service.setTaskColor(id, 'green'), error => error.code === 'invalid_color');
  await assert.rejects(() => service.setTaskColor('missing-task', 1), error => error.code === 'task_not_found');
  await assert.rejects(() => service.updateSettings({ serverUrl: 'http://notes.example.com' }), error => error.code === 'insecure_server_url');
  await assert.rejects(() => service.updateSettings({ serverUrl: 'not a url' }), error => error.code === 'invalid_server_url');

  state = await service.deleteTask(id);
  assert.equal(state.tasks.length, 0);
  assert.equal(state.sync.pendingCount, 1);
  await assert.rejects(() => service.deleteTask(id), error => error.code === 'task_not_found');

  // Reopen the same directory through a fresh store and service: both the tombstone and dirty intent survive.
  const reopened = await makeDevice(t, { dataDir: device.dir, token: device.tokenStore.token });
  const reopenedState = reopened.service.getPublicState();
  assert.equal(reopenedState.tasks.length, 0);
  assert.equal(reopenedState.sync.pendingCount, 1);
  assert.equal(Object.keys(reopened.store.read().tasks).length, 1);
  assert.notEqual(reopened.store.read().tasks[id].deletedAt, null);
  await store.flush();
  reopened.service.dispose();
  service.dispose();
});

test('two devices add, pull, delete and persist; server stays free of duplicate tombstones', async t => {
  const { db, running } = await setupServer(t);
  const tokenA = issueToken(db, { name: 'A' }).token;
  const tokenB = issueToken(db, { name: 'B' }).token;
  const a = await makeDevice(t, { serverUrl: running.url, token: tokenA });
  const b = await makeDevice(t, { serverUrl: running.url, token: tokenB });

  let state = await a.service.addTask({ title: '准备周报', startDate: '2026-12-19', endDate: '2026-12-21' });
  const id = state.tasks[0].id;
  state = await a.service.syncNow();
  assert.equal(state.sync.lastSyncError, null);
  assert.equal(state.sync.syncing, false);
  assert.equal(state.sync.pendingCount, 0);
  assert.notEqual(state.sync.lastSyncAt, null);
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM tasks').get().count, 1);

  state = await b.service.syncNow();
  assert.equal(state.tasks.length, 1);
  assert.equal(state.tasks[0].title, '准备周报');
  assert.equal(state.sync.pendingCount, 0);

  state = await b.service.deleteTask(id);
  assert.equal(state.tasks.length, 0);
  assert.equal(state.sync.pendingCount, 1);
  state = await b.service.syncNow();
  assert.equal(state.sync.pendingCount, 0);
  assert.equal(state.sync.lastSyncError, null);

  state = await a.service.syncNow();
  assert.equal(state.tasks.length, 0);
  assert.equal(state.sync.pendingCount, 0);
  const row = db.prepare('SELECT deleted_at, version FROM tasks').get();
  assert.notEqual(row.deleted_at, null);
  assert.equal(row.version, 2);

  // A fresh service on A's directory reads the same durable state; syncing again changes nothing.
  a.service.dispose();
  const reopened = await makeDevice(t, { serverUrl: running.url, token: tokenA, dataDir: a.dir });
  state = reopened.service.getPublicState();
  assert.equal(state.tasks.length, 0);
  assert.equal(state.sync.pendingCount, 0);
  state = await reopened.service.syncNow();
  assert.equal(state.sync.lastSyncError, null);
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM tasks').get().count, 1);
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM processed_ops').get().count, 2);
  reopened.service.dispose();
  b.service.dispose();
});

test('manual color changes sync to other devices, can return to automatic, and reject while conflicted', async t => {
  const { db, running } = await setupServer(t);
  const tokenA = issueToken(db, { name: 'A' }).token;
  const tokenB = issueToken(db, { name: 'B' }).token;
  const a = await makeDevice(t, { serverUrl: running.url, token: tokenA });
  const b = await makeDevice(t, { serverUrl: running.url, token: tokenB });

  let state = await a.service.addTask({ title: '会变色的周报', startDate: '2026-12-16', endDate: '2026-12-20' });
  const id = state.tasks[0].id;
  assert.equal(state.tasks[0].color, null);
  await a.service.syncNow();
  state = await b.service.syncNow();
  assert.equal(state.tasks[0].color, null);

  // A chooses an explicit tone: this is a normal versioned update and reaches B.
  state = await a.service.setTaskColor(id, 2);
  assert.equal(state.tasks[0].color, 2);
  assert.equal(state.sync.pendingCount, 1);
  state = await a.service.syncNow();
  assert.equal(state.sync.lastSyncError, null);
  assert.equal(state.sync.pendingCount, 0);
  let row = db.prepare('SELECT color, version FROM tasks WHERE id = ?').get(id);
  assert.equal(row.color, 2);
  assert.equal(row.version, 2);
  state = await b.service.syncNow();
  assert.equal(state.tasks[0].color, 2);
  assert.equal(state.tasks[0].title, '会变色的周报');

  // B changes it back to automatic; the server stores null and A receives it.
  state = await b.service.setTaskColor(id, null);
  assert.equal(state.tasks[0].color, null);
  await b.service.syncNow();
  state = await a.service.syncNow();
  assert.equal(state.tasks[0].color, null);
  row = db.prepare('SELECT color, version FROM tasks WHERE id = ?').get(id);
  assert.equal(row.color, null);
  assert.equal(row.version, 3);

  // Setting the same color is a no-op: no dirty flag, no new server revision.
  state = await a.service.setTaskColor(id, null);
  assert.equal(state.sync.pendingCount, 0);
  const before = db.prepare('SELECT rev FROM notebooks').get().rev;
  state = await a.service.syncNow();
  assert.equal(db.prepare('SELECT rev FROM notebooks').get().rev, before);

  // A blocked conflict cannot be silently recolored.
  const rogue = await rawSync(running.url, tokenA, {
    cursor: before,
    operations: [{ opId: 'raw-color-conflict-1', taskId: id, kind: 'put', baseVersion: 3, data: { title: '服务器新版本', startDate: '2026-12-16', endDate: '2026-12-20', createdAt: state.tasks[0].createdAt, color: 1 } }],
  });
  assert.equal(rogue.body.receipts[0].status, 'accepted');
  // A still believes version 3 and picks a color offline; the next sync surfaces an explicit conflict.
  state = await a.service.setTaskColor(id, 3);
  assert.equal(state.tasks[0].color, 3);
  assert.equal(state.sync.pendingCount, 1);
  state = await a.service.syncNow();
  assert.equal(state.sync.conflicts.length, 1);
  assert.equal(state.tasks[0].color, 3);
  assert.equal(state.tasks[0].title, '会变色的周报');
  const conflictingId = state.tasks[0].id;
  await assert.rejects(() => a.service.setTaskColor(conflictingId, 0), error => error.code === 'conflict_unresolved');
  a.service.dispose();
  b.service.dispose();
});

test('legacy local data without a color field loads as automatic without rewriting other fields', async t => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'dsh-notebook-legacy-test-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const legacy = {
    schemaVersion: 1,
    deviceId: '22222222-2222-4222-8222-222222222222',
    serverUrl: '',
    cursor: 0,
    tasks: {
      [TASK_A]: {
        id: TASK_A, title: '升级前的事项', startDate: '2026-12-19', endDate: '2026-12-19',
        createdAt: '2026-12-19T02:00:00.000Z', updatedAt: '2026-12-19T02:00:00.000Z',
        deletedAt: null, version: 0, dirty: true, pendingOp: null, conflict: null,
      },
    },
    lastSyncAt: null,
    lastSyncError: null,
    createdAt: '2026-12-19T02:00:00.000Z',
  };
  await writeFile(path.join(dir, 'notebook.json'), JSON.stringify(legacy), 'utf8');
  const store = new LocalStore({ dataDir: dir });
  await store.open();
  const state = store.read();
  assert.equal(state.tasks[TASK_A].color, null);
  assert.equal(state.tasks[TASK_A].autoTone, null);
  assert.equal(state.tasks[TASK_A].title, '升级前的事项');
  assert.equal(state.tasks[TASK_A].dirty, true);
});

test('custom hex colors from the hue picker sync between devices, canonicalize, and survive reopen', async t => {
  const { db, running } = await setupServer(t);
  const tokenA = issueToken(db, { name: 'A' }).token;
  const tokenB = issueToken(db, { name: 'B' }).token;
  const a = await makeDevice(t, { serverUrl: running.url, token: tokenA });
  const b = await makeDevice(t, { serverUrl: running.url, token: tokenB });

  let state = await a.service.addTask({ title: '自定义颜色事项', startDate: '2026-12-19', endDate: '2026-12-19' });
  const id = state.tasks[0].id;
  await a.service.syncNow();
  await b.service.syncNow();

  state = await a.service.setTaskColor(id, '#7C5CFF');
  assert.equal(state.tasks[0].color, '#7c5cff');
  assert.equal(state.sync.pendingCount, 1);
  state = await a.service.syncNow();
  assert.equal(state.sync.lastSyncError, null);
  assert.equal(state.sync.pendingCount, 0);
  let row = db.prepare('SELECT color, version FROM tasks WHERE id = ?').get(id);
  assert.equal(row.color, '#7c5cff');
  assert.equal(row.version, 2);
  state = await b.service.syncNow();
  assert.equal(state.tasks[0].color, '#7c5cff');

  // B chooses another custom color; A receives the exact canonical hex.
  state = await b.service.setTaskColor(id, '#FF8800');
  assert.equal(state.tasks[0].color, '#ff8800');
  await b.service.syncNow();
  state = await a.service.syncNow();
  assert.equal(state.tasks[0].color, '#ff8800');
  row = db.prepare('SELECT color, version FROM tasks WHERE id = ?').get(id);
  assert.equal(row.color, '#ff8800');
  assert.equal(row.version, 3);

  // Reopening A's durable document preserves the custom value.
  a.service.dispose();
  const reopened = await makeDevice(t, { serverUrl: running.url, token: tokenA, dataDir: a.dir });
  state = reopened.service.getPublicState();
  assert.equal(state.tasks[0].color, '#ff8800');
  reopened.service.dispose();

  for (const bad of ['#fff', 'red', '#12345g', '#1234567', 1.5]) {
    await assert.rejects(() => b.service.setTaskColor(id, bad), error => error.code === 'invalid_color');
  }
  b.service.dispose();
});

test('automatic colors use a balanced eight-tone cycle, stay remembered across manual colors, and sync', async t => {
  const { db, running } = await setupServer(t);
  const tokenA = issueToken(db, { name: 'A' }).token;
  const tokenB = issueToken(db, { name: 'B' }).token;
  const a = await makeDevice(t, { serverUrl: running.url, token: tokenA });
  const b = await makeDevice(t, { serverUrl: running.url, token: tokenB });

  const ids = [];
  for (let index = 0; index < 10; index += 1) {
    const state = await a.service.addTask({ title: '自动配色 ' + index, startDate: '2026-12-20', endDate: '2026-12-20' });
    const created = state.tasks.find(task => task.title === '自动配色 ' + index);
    ids.push(created.id);
    assert.equal(created.color, null);
    assert.equal(created.autoTone, index % 8);
  }
  let state = a.service.getPublicState();
  const counts = Array(8).fill(0);
  for (const task of state.tasks) counts[task.autoTone] += 1;
  assert.deepEqual(counts, [2, 2, 1, 1, 1, 1, 1, 1]);
  assert.equal(state.tasks.every(task => task.color === null), true);

  // Choosing a manual color does not forget the balanced automatic tone; selecting Auto restores it.
  state = await a.service.setTaskColor(ids[0], '#ec4899');
  assert.equal(state.tasks.find(task => task.id === ids[0]).autoTone, 0);
  state = await a.service.setTaskColor(ids[0], null);
  assert.equal(state.tasks.find(task => task.id === ids[0]).color, null);
  assert.equal(state.tasks.find(task => task.id === ids[0]).autoTone, 0);

  await a.service.syncNow();
  state = await b.service.syncNow();
  assert.deepEqual([...new Set(state.tasks.map(task => task.autoTone))].sort((left, right) => left - right), [0, 1, 2, 3, 4, 5, 6, 7]);
  assert.equal(db.prepare('SELECT auto_tone FROM tasks WHERE id = ?').get(ids[7]).auto_tone, 7);
  a.service.dispose();
  b.service.dispose();
});

test('editing a task name and date range persists, trims, syncs as a new version, and rejects invalid input', async t => {
  const { db, running } = await setupServer(t);
  const tokenA = issueToken(db, { name: 'A' }).token;
  const tokenB = issueToken(db, { name: 'B' }).token;
  const a = await makeDevice(t, { serverUrl: running.url, token: tokenA });
  const b = await makeDevice(t, { serverUrl: running.url, token: tokenB });

  let state = await a.service.addTask({ title: '旧名称', startDate: '2026-12-20', endDate: '2026-12-21' });
  const id = state.tasks[0].id;
  await a.service.syncNow();
  await b.service.syncNow();

  await assert.rejects(() => a.service.updateTask(id, { title: '   ', startDate: '2026-12-20', endDate: '2026-12-21' }), error => error.code === 'title_required');
  await assert.rejects(() => a.service.updateTask(id, { title: '坏日期', startDate: '2026-02-30', endDate: '2026-03-01' }), error => error.code === 'invalid_date');
  await assert.rejects(() => a.service.updateTask(id, { title: '倒序', startDate: '2026-12-24', endDate: '2026-12-22' }), error => error.code === 'date_order');
  await assert.rejects(() => a.service.updateTask('missing-task', { title: '不存在', startDate: '2026-12-20', endDate: '2026-12-21' }), error => error.code === 'task_not_found');

  state = await a.service.updateTask(id, { title: '  新名称（已修改）  ', startDate: '2026-12-22', endDate: '2026-12-25' });
  assert.equal(state.tasks[0].title, '新名称（已修改）');
  assert.equal(state.tasks[0].startDate, '2026-12-22');
  assert.equal(state.tasks[0].endDate, '2026-12-25');
  assert.equal(state.tasks[0].color, null);
  assert.equal(state.tasks[0].autoTone, 0);
  assert.equal(state.sync.pendingCount, 1);
  state = await a.service.syncNow();
  assert.equal(state.sync.lastSyncError, null);
  assert.equal(state.sync.pendingCount, 0);
  let row = db.prepare('SELECT title, start_date, end_date, color, auto_tone, version FROM tasks WHERE id = ?').get(id);
  assert.deepEqual({ ...row }, { title: '新名称（已修改）', start_date: '2026-12-22', end_date: '2026-12-25', color: null, auto_tone: 0, version: 2 });

  state = await b.service.syncNow();
  assert.equal(state.tasks[0].title, '新名称（已修改）');
  assert.equal(state.tasks[0].startDate, '2026-12-22');
  assert.equal(state.tasks[0].endDate, '2026-12-25');
  assert.equal(state.tasks[0].autoTone, 0);

  // Saving identical values is a no-op and does not create a new server revision.
  state = await a.service.updateTask(id, { title: '新名称（已修改）', startDate: '2026-12-22', endDate: '2026-12-25' });
  assert.equal(state.sync.pendingCount, 0);
  assert.equal(db.prepare('SELECT rev FROM notebooks').get().rev, 2);

  // Reopening A's local document keeps the edited task.
  a.service.dispose();
  const reopened = await makeDevice(t, { serverUrl: running.url, token: tokenA, dataDir: a.dir });
  state = reopened.service.getPublicState();
  assert.equal(state.tasks[0].title, '新名称（已修改）');
  assert.equal(state.tasks[0].startDate, '2026-12-22');
  reopened.service.dispose();
  b.service.dispose();
});

test('managed SSH tunnel opens before a sync, closes after success or network failure, and exposes local-first direction', async t => {
  const { db, running } = await setupServer(t);
  const token = issueToken(db, { name: 'Tunnel device' }).token;
  const events = [];
  const opened = [];
  const tunnelFactory = async options => {
    opened.push(options);
    events.push('open');
    return { close: async () => { events.push('close'); } };
  };
  let failFetch = false;
  const device = await makeDevice(t, {
    token, tunnelFactory,
    fetchImpl: async (...args) => { events.push('fetch'); if (failFetch) throw new Error('offline'); return globalThis.fetch(...args); },
  });
  let state = await device.service.addTask({ title: '经隧道上传', startDate: '2026-12-20', endDate: '2026-12-20' });
  state = await device.service.updateSettings({
    serverUrl: running.url,
    tunnel: { enabled: true, target: 'ubuntu@example.test', port: 2222, identityFile: 'C:/keys/id_test', remotePort: 18080 },
  });
  assert.equal(state.sync.configured, true);
  assert.equal(state.sync.transport, 'ssh-tunnel');
  state = await device.service.syncNow();
  assert.deepEqual(events, ['open', 'fetch', 'fetch', 'close']);
  assert.equal(opened[0].target, 'ubuntu@example.test');
  assert.equal(opened[0].sshPort, 2222);
  assert.equal(opened[0].identityFile, 'C:/keys/id_test');
  assert.equal(opened[0].remotePort, 18080);
  assert.equal(opened[0].localPort, Number(new URL(running.url).port));
  assert.equal(state.sync.lastSyncError, null);
  assert.equal(state.sync.tunnelPhase, 'idle');
  assert.deepEqual({ uploaded: state.sync.lastSummary.uploaded, downloaded: state.sync.lastSummary.downloaded, conflicts: state.sync.lastSummary.conflicts, direction: state.sync.lastSummary.direction }, { uploaded: 1, downloaded: 0, conflicts: 0, direction: 'two-way-local-first' });

  state = await device.service.addTask({ title: '下载到第二台', startDate: '2026-12-21', endDate: '2026-12-21' });
  events.length = 0;
  state = await device.service.syncNow();
  assert.deepEqual(events, ['open', 'fetch', 'fetch', 'close']);
  assert.equal(state.sync.lastSummary.uploaded, 1);
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM tasks').get().count, 2);

  failFetch = true;
  events.length = 0;
  state = await device.service.syncNow();
  assert.deepEqual(events, ['open', 'fetch', 'close']);
  assert.equal(state.sync.lastSyncError.code, 'network_error');
  assert.equal(state.sync.tunnelPhase, 'idle');
  device.service.dispose();
});

test('tunnel startup failure skips network I/O and maps safe SSH error codes; tunnel settings are validated and migrated', async t => {
  const calls = [];
  let mode = 'auth';
  const device = await makeDevice(t, {
    token: 'nbd_unused_but_long_enough_token_value',
    tunnelFactory: async () => { calls.push('open'); const error = new Error('x'); error.code = mode === 'auth' ? 'ssh_auth_failed' : 'tunnel_start_failed'; throw error; },
    fetchImpl: async () => { calls.push('fetch'); throw new Error('must not fetch'); },
  });
  const { service, store } = device;
  await assert.rejects(() => service.updateSettings({ serverUrl: 'https://notes.example.com', tunnel: { enabled: true, target: 'ubuntu@example.test' } }), error => error.code === 'tunnel_requires_loopback');
  await assert.rejects(() => service.updateSettings({ serverUrl: 'http://127.0.0.1:18080', tunnel: { enabled: true, target: '' } }), error => error.code === 'tunnel_target_required');
  await assert.rejects(() => service.updateSettings({ serverUrl: 'http://127.0.0.1:18080', tunnel: { enabled: true, target: '--bad option' } }), error => error.code === 'invalid_tunnel_target');
  await assert.rejects(() => service.updateSettings({ serverUrl: 'http://127.0.0.1:18080', tunnel: { enabled: true, target: 'ok@host', port: 70000 } }), error => error.code === 'invalid_tunnel');
  await service.updateSettings({ serverUrl: 'http://127.0.0.1:18080', tunnel: { enabled: false, target: '', port: 22, identityFile: '', remotePort: 18080 } });
  await service.updateSettings({ serverUrl: 'http://127.0.0.1:18080', tunnel: { enabled: true, target: 'ubuntu@example.test', port: 22, identityFile: '', remotePort: 18080 } });
  let state = await service.syncNow();
  assert.deepEqual(calls, ['open']);
  assert.equal(state.sync.lastSyncError.code, 'ssh_auth_failed');
  assert.equal(state.sync.tunnelPhase, 'idle');
  mode = 'start';
  state = await service.syncNow();
  assert.equal(state.sync.lastSyncError.code, 'tunnel_start_failed');
  assert.equal(calls.length, 2);
  await store.flush();
  service.dispose();
  const reopened = await makeDevice(t, { dataDir: device.dir, token: 'nbd_unused_but_long_enough_token_value' });
  const restored = reopened.service.getPublicState();
  assert.equal(restored.sync.tunnel.enabled, true);
  assert.equal(restored.sync.tunnel.target, 'ubuntu@example.test');
  reopened.service.dispose();
});

test('timed tasks validate and sync HH:mm to another device while legacy all-day tasks remain null', async t => {
  const { db, running } = await setupServer(t);
  const tokenA = issueToken(db, { name: 'Timed host A' }).token;
  const tokenB = issueToken(db, { name: 'Timed host B' }).token;
  const a = await makeDevice(t, { serverUrl: running.url, token: tokenA });
  const b = await makeDevice(t, { serverUrl: running.url, token: tokenB });
  await a.service.addTask({ title: '旧的全天事项', startDate: '2026-12-22', endDate: '2026-12-22' });
  await assert.rejects(() => a.service.addTask({ title: '只有开始时间', startDate: '2026-12-22', endDate: '2026-12-22', startTime: '09:00' }), error => error.code === 'invalid_time');
  await assert.rejects(() => a.service.addTask({ title: '格式不对', startDate: '2026-12-22', endDate: '2026-12-22', startTime: '9:00', endTime: '10:00' }), error => error.code === 'invalid_time');
  await assert.rejects(() => a.service.addTask({ title: '逆序', startDate: '2026-12-22', endDate: '2026-12-22', startTime: '10:00', endTime: '09:00' }), error => error.code === 'time_order');
  let state = await a.service.addTask({ title: '分时事项', startDate: '2026-12-22', endDate: '2026-12-22', startTime: '09:05', endTime: '10:30' });
  const timed = state.tasks.find(task => task.title === '分时事项');
  assert.equal(timed.startTime, '09:05');
  assert.equal(timed.endTime, '10:30');
  assert.equal(state.tasks.find(task => task.title === '旧的全天事项').startTime, null);
  state = await a.service.syncNow();
  assert.equal(state.sync.lastSyncError, null);
  assert.equal(state.sync.pendingCount, 0);
  assert.equal(db.prepare('SELECT start_time FROM tasks WHERE title = ?').get('分时事项').start_time, '09:05');
  state = await b.service.syncNow();
  assert.equal(state.sync.lastSyncError, null);
  const pulled = state.tasks.find(task => task.title === '分时事项');
  assert.equal(pulled.startTime, '09:05');
  assert.equal(pulled.endTime, '10:30');
  assert.equal(state.tasks.find(task => task.title === '旧的全天事项').startTime, null);
  state = await b.service.updateTask(pulled.id, { title: pulled.title, startDate: pulled.startDate, endDate: pulled.endDate, startTime: '09:05', endTime: '11:00' });
  assert.equal(state.tasks.find(task => task.id === pulled.id).endTime, '11:00');
  state = await b.service.syncNow();
  state = await a.service.syncNow();
  assert.equal(state.tasks.find(task => task.id === pulled.id).endTime, '11:00');
  a.service.dispose();
  b.service.dispose();
});

test('an older protocol server is refused before timed operations are sent and loses no local time', async t => {
  const calls = [];
  const device = await makeDevice(t, {
    token: 'nbd_unused_but_long_enough_token_value',
    fetchImpl: async (url, init) => {
      calls.push({ url: String(url), method: init?.method });
      if (String(url).endsWith('/healthz')) return new Response(JSON.stringify({ ok: true, service: 'dsh-notebook-sync', protocol: 1 }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      throw new Error('sync request must not be sent to protocol 1');
    },
  });
  await device.service.updateSettings({ serverUrl: 'http://127.0.0.1:18080' });
  await device.service.addTask({ title: '等待服务器升级', startDate: '2026-12-22', endDate: '2026-12-22', startTime: '14:15', endTime: '15:45' });
  let state = await device.service.syncNow();
  assert.equal(state.sync.lastSyncError.code, 'server_update_required');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].method, 'GET');
  assert.equal(calls[0].url, 'http://127.0.0.1:18080/healthz');
  assert.equal(state.sync.pendingCount, 1);
  assert.equal(state.tasks[0].startTime, '14:15');
  assert.equal(state.tasks[0].endTime, '15:45');
  device.service.dispose();
});

test('completion toggles independently, survives reopen sync and rejects invalid or conflicting updates', async t => {
  const { db, running } = await setupServer(t);
  const tokenA = issueToken(db, { name: 'Completion A' }).token;
  const tokenB = issueToken(db, { name: 'Completion B' }).token;
  const a = await makeDevice(t, { serverUrl: running.url, token: tokenA });
  const b = await makeDevice(t, { serverUrl: running.url, token: tokenB });
  let state = await a.service.addTask({ title: '要完成的任务', startDate: '2026-12-22', endDate: '2026-12-22', startTime: '00:00', endTime: '23:00' });
  const id = state.tasks[0].id;
  assert.equal(state.tasks[0].completedAt, null);
  await assert.rejects(() => a.service.setTaskCompletion(id, 'yes'), error => error.code === 'invalid_completion');
  await assert.rejects(() => a.service.setTaskCompletion('missing-task', true), error => error.code === 'task_not_found');
  state = await a.service.setTaskCompletion(id, true);
  const completedAt = state.tasks[0].completedAt;
  assert.equal(typeof completedAt, 'string');
  assert.equal(state.tasks[0].completedAt, completedAt);
  const versionAfterDone = a.store.read().tasks[id].version;
  state = await a.service.setTaskCompletion(id, true);
  assert.equal(state.tasks[0].completedAt, completedAt);
  state = await a.service.syncNow();
  assert.equal(state.sync.lastSyncError, null);
  assert.equal(db.prepare('SELECT completed_at FROM tasks WHERE id = ?').get(id).completed_at, completedAt);
  assert.equal(versionAfterDone, 0);
  state = await b.service.syncNow();
  assert.equal(state.tasks[0].completedAt, completedAt);
  assert.equal(state.tasks[0].startTime, '00:00');
  state = await b.service.setTaskCompletion(id, false);
  assert.equal(state.tasks[0].completedAt, null);
  assert.equal(state.tasks[0].startTime, '00:00');
  state = await b.service.syncNow();
  state = await a.service.syncNow();
  assert.equal(state.tasks[0].completedAt, null);
  a.service.dispose();
  b.service.dispose();
});

test('a protocol 2 server is rejected before an explicit completion is sent', async t => {
  const calls = [];
  const device = await makeDevice(t, {
    token: 'nbd_unused_but_long_enough_token_value',
    fetchImpl: async url => {
      calls.push(String(url));
      return new Response(JSON.stringify({ ok: true, service: 'dsh-notebook-sync', protocol: 2 }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    },
  });
  await device.service.updateSettings({ serverUrl: 'http://127.0.0.1:18080' });
  const added = await device.service.addTask({ title: '旧服务器不懂完成状态', startDate: '2026-12-22', endDate: '2026-12-22' });
  await device.service.setTaskCompletion(added.tasks[0].id, true);
  const state = await device.service.syncNow();
  assert.equal(state.sync.lastSyncError.code, 'server_update_required');
  assert.equal(calls.length, 1);
  assert.equal(calls[0], 'http://127.0.0.1:18080/healthz');
  assert.equal(typeof state.tasks[0].completedAt, 'string');
  assert.equal(state.sync.pendingCount, 1);
  device.service.dispose();
});

test('offline adds and deletes remain durable, retry with backoff state and converge after reconnect', async t => {
  const { db, running } = await setupServer(t);
  const tokenA = issueToken(db, { name: 'A' }).token;
  const tokenB = issueToken(db, { name: 'B' }).token;
  let online = true;
  const flakyFetch = async (url, init) => {
    if (!online) throw new TypeError('network down');
    return fetch(url, init);
  };
  const a = await makeDevice(t, { serverUrl: running.url, token: tokenA, fetchImpl: flakyFetch });
  const b = await makeDevice(t, { serverUrl: running.url, token: tokenB });

  await a.service.addTask({ title: '已同步事项', startDate: '2026-12-19', endDate: '2026-12-19' });
  await a.service.syncNow();
  await b.service.syncNow();
  const existingId = b.service.getPublicState().tasks[0].id;

  online = false;
  await a.service.addTask({ title: '离线新增', startDate: '2026-12-20', endDate: '2026-12-20' });
  let state = await a.service.syncNow();
  assert.equal(state.sync.lastSyncError.code, 'network_error');
  assert.equal(state.sync.pendingCount, 1);
  assert.equal(state.tasks.length, 2);

  state = await b.service.deleteTask(existingId);
  state = await b.service.syncNow();
  assert.equal(state.tasks.length, 0);
  assert.equal(state.sync.lastSyncError, null);

  // While A was offline, B's delete reached the server. A's own unsynced add is independent.
  online = true;
  state = await a.service.syncNow();
  assert.equal(state.sync.lastSyncError, null);
  assert.equal(state.sync.pendingCount, 0);
  assert.deepEqual(state.tasks.map(task => task.title), ['离线新增']);
  state = await b.service.syncNow();
  assert.deepEqual(state.tasks.map(task => task.title), ['离线新增']);
  a.service.dispose();
  b.service.dispose();
});

test('a committed response lost in transit is retried with the same opId and never duplicates', async t => {
  const { db, running } = await setupServer(t);
  const token = issueToken(db, { name: 'A' }).token;
  let dropped = false;
  const dropOnceFetch = async (url, init) => {
    const response = await fetch(url, init);
    if (!dropped && String(url).includes(SYNC_PATH)) {
      dropped = true;
      throw new TypeError('connection reset after server commit');
    }
    return response;
  };
  const a = await makeDevice(t, { serverUrl: running.url, token, fetchImpl: dropOnceFetch });
  await a.service.addTask({ title: '只应出现一次', startDate: '2026-12-19', endDate: '2026-12-19' });
  let state = await a.service.syncNow();
  assert.equal(state.sync.lastSyncError.code, 'network_error');
  assert.equal(state.sync.pendingCount, 1);
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM tasks').get().count, 1);
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM processed_ops').get().count, 1);

  state = await a.service.syncNow();
  assert.equal(state.sync.lastSyncError, null);
  assert.equal(state.sync.pendingCount, 0);
  assert.equal(state.tasks.length, 1);
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM tasks').get().count, 1);
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM processed_ops').get().count, 1);
  assert.equal(db.prepare('SELECT rev FROM notebooks').get().rev, 1);
  a.service.dispose();
});

test('a task added and deleted before any sync leaves no server row and forgets its local tombstone', async t => {
  const { db, running } = await setupServer(t);
  const token = issueToken(db, { name: 'A' }).token;
  const a = await makeDevice(t, { serverUrl: running.url, token });
  const added = await a.service.addTask({ title: '临时事项', startDate: '2026-12-19', endDate: '2026-12-19' });
  await a.service.deleteTask(added.tasks[0].id);
  let state = await a.service.syncNow();
  assert.equal(state.sync.lastSyncError, null);
  assert.equal(state.sync.pendingCount, 0);
  assert.equal(state.tasks.length, 0);
  assert.deepEqual(state.sync.conflicts, []);
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM tasks').get().count, 0);
  assert.equal(db.prepare('SELECT COUNT(*) AS count FROM processed_ops').get().count, 1);
  assert.deepEqual(Object.keys(a.store.read().tasks), []);
  state = await a.service.syncNow();
  assert.equal(state.sync.lastSyncError, null);
  a.service.dispose();
});

test('deleting a task while its create is in flight keeps the create snapshot, then sends a versioned delete', async t => {
  const { db, running } = await setupServer(t);
  const token = issueToken(db, { name: 'A' }).token;
  let releaseGate;
  let signalResponse;
  const responseArrived = new Promise(resolve => { signalResponse = resolve; });
  const gate = new Promise(resolve => { releaseGate = resolve; });
  let hold = true;
  const heldFetch = async (url, init) => {
    const response = await fetch(url, init);
    if (hold) {
      hold = false;
      signalResponse();
      await gate;
    }
    return response;
  };
  const a = await makeDevice(t, { serverUrl: running.url, token, fetchImpl: heldFetch });
  const added = await a.service.addTask({ title: '在途新增后删除', startDate: '2026-12-19', endDate: '2026-12-19' });
  const id = added.tasks[0].id;

  const firstSync = a.service.syncNow();
  await responseArrived;
  const afterDelete = await a.service.deleteTask(id);
  assert.equal(afterDelete.tasks.length, 0);
  assert.equal(afterDelete.sync.pendingCount, 1);
  releaseGate();
  let state = await firstSync;
  assert.equal(state.sync.lastSyncError, null);
  assert.equal(state.tasks.length, 0);
  assert.equal(state.sync.pendingCount, 1);
  let serverRow = db.prepare('SELECT deleted_at, version FROM tasks').get();
  assert.equal(serverRow.deleted_at, null);
  assert.equal(serverRow.version, 1);

  state = await a.service.syncNow();
  assert.equal(state.sync.lastSyncError, null);
  assert.equal(state.sync.pendingCount, 0);
  assert.equal(state.tasks.length, 0);
  serverRow = db.prepare('SELECT deleted_at, version FROM tasks').get();
  assert.notEqual(serverRow.deleted_at, null);
  assert.equal(serverRow.version, 2);
  a.service.dispose();
});

test('a delete based on a stale version becomes an explicit conflict that can be kept locally or discarded', async t => {
  const { db, running } = await setupServer(t);
  const tokenA = issueToken(db, { name: 'A' }).token;
  const tokenB = issueToken(db, { name: 'B' }).token;
  const a = await makeDevice(t, { serverUrl: running.url, token: tokenA });
  const b = await makeDevice(t, { serverUrl: running.url, token: tokenB });

  const added = await a.service.addTask({ title: '原计划', startDate: '2026-12-19', endDate: '2026-12-19' });
  const firstId = added.tasks[0].id;
  await a.service.syncNow();
  await b.service.syncNow();

  // Another client updates the task on the server while B still knows version 1.
  let raw = await rawSync(running.url, tokenA, {
    cursor: 1,
    operations: [{ opId: 'raw-update-0001', taskId: firstId, kind: 'put', baseVersion: 1, data: { title: '服务器上的新计划', startDate: '2026-12-20', endDate: '2026-12-21', createdAt: added.tasks[0].createdAt } }],
  });
  assert.equal(raw.body.receipts[0].status, 'accepted');

  await b.service.deleteTask(firstId);
  let state = await b.service.syncNow();
  assert.equal(state.sync.conflicts.length, 1);
  assert.equal(state.sync.conflicts[0].action, 'delete');
  assert.equal(state.sync.conflicts[0].title, '原计划');
  assert.equal(state.sync.conflicts[0].serverTask.title, '服务器上的新计划');
  assert.equal(state.sync.pendingCount, 1);
  assert.equal(state.tasks.length, 0);

  // Keep local: adopt the current server version as the base for the desired delete.
  state = await b.service.resolveConflict(firstId, 'local');
  assert.equal(state.sync.conflicts.length, 0);
  assert.equal(state.sync.pendingCount, 1);
  state = await b.service.syncNow();
  assert.equal(state.sync.lastSyncError, null);
  assert.equal(state.sync.pendingCount, 0);
  let row = db.prepare('SELECT title, deleted_at, version FROM tasks WHERE id = ?').get(firstId);
  assert.equal(row.title, '服务器上的新计划');
  assert.notEqual(row.deleted_at, null);
  assert.equal(row.version, 3);

  // A second task: choose "use server" and restore the server's live version locally.
  raw = await rawSync(running.url, tokenA, {
    cursor: 3,
    operations: [{ opId: 'raw-create-0002', taskId: TASK_B, kind: 'put', baseVersion: 0, data: { title: '第二件事', startDate: '2026-12-22', endDate: '2026-12-22', createdAt: '2026-12-19T02:00:00.000Z' } }],
  });
  assert.equal(raw.body.receipts[0].status, 'accepted');
  state = await b.service.syncNow();
  assert.equal(state.tasks.length, 1);
  raw = await rawSync(running.url, tokenA, {
    cursor: 4,
    operations: [{ opId: 'raw-update-0003', taskId: TASK_B, kind: 'put', baseVersion: 4, data: { title: '第二件事（已改）', startDate: '2026-12-23', endDate: '2026-12-23', createdAt: '2026-12-19T02:00:00.000Z' } }],
  });
  assert.equal(raw.body.receipts[0].status, 'accepted');
  await b.service.deleteTask(TASK_B);
  state = await b.service.syncNow();
  assert.equal(state.sync.conflicts.length, 1);
  assert.equal(state.sync.conflicts[0].serverTask.title, '第二件事（已改）');
  state = await b.service.resolveConflict(TASK_B, 'server');
  assert.deepEqual(state.sync.conflicts, []);
  assert.equal(state.tasks.length, 1);
  assert.equal(state.tasks[0].title, '第二件事（已改）');
  assert.equal(state.tasks[0].startDate, '2026-12-23');
  assert.equal(state.sync.pendingCount, 0);
  a.service.dispose();
  b.service.dispose();
});

test('an invalid or revoked token records a clear sync error without exposing the token', async t => {
  const { db, running } = await setupServer(t);
  const issued = issueToken(db, { name: 'A' });
  const a = await makeDevice(t, { serverUrl: running.url, token: issued.token });
  await a.service.addTask({ title: '保留本机', startDate: '2026-12-19', endDate: '2026-12-19' });
  // Revoke directly through the database module through another import would be equivalent; use admin module API here.
  db.prepare('UPDATE devices SET revoked_at = ? WHERE id = ?').run(new Date().toISOString(), issued.deviceId);
  let state = await a.service.syncNow();
  assert.equal(state.sync.lastSyncError.code, 'unauthorized');
  assert.equal(state.sync.pendingCount, 1);
  assert.equal(state.tasks.length, 1);
  assert.equal(JSON.stringify(state).includes(issued.token), false);
  state = await a.service.syncNow();
  assert.equal(state.sync.lastSyncError.code, 'unauthorized');
  a.service.dispose();
});
