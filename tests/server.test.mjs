import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { HEALTH_PATH, SYNC_PATH } from '../shared/protocol.js';
import { listenSyncServer } from '../server/app.js';
import { getTaskRow, issueToken, mapTaskRow, openDatabase, revokeToken } from '../server/db.js';

const TASK_A = '11111111-1111-4111-8111-111111111111';
const TASK_B = '22222222-2222-4222-8222-222222222222';

async function setup(t, options = {}) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'dsh-notebook-server-test-'));
  const db = openDatabase(path.join(dir, 'notebook.sqlite'));
  const running = await listenSyncServer({ db, port: 0, ...options });
  t.after(async () => {
    await running.close();
    db.close();
    await rm(dir, { recursive: true, force: true });
  });
  return { dir, db, running };
}

async function sync(base, token, body) {
  const response = await fetch(`${base}${SYNC_PATH}`, {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

function putOp(opId, taskId, baseVersion, overrides = {}) {
  return {
    opId,
    taskId,
    kind: 'put',
    baseVersion,
    data: {
      title: '准备周报',
      startDate: '2026-12-19',
      endDate: '2026-12-21',
      createdAt: '2026-12-19T02:00:00.000Z',
      ...overrides,
    },
  };
}

test('health is public; sync requires a valid, non-revoked bearer token', async t => {
  const { db, running } = await setup(t);
  const health = await fetch(`${running.url}${HEALTH_PATH}`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { ok: true, service: 'dsh-notebook-sync', protocol: 3 });

  const noAuth = await sync(running.url, null, { cursor: 0, operations: [] });
  assert.equal(noAuth.status, 401);
  assert.equal(noAuth.body.error.code, 'unauthorized');

  const bad = await sync(running.url, 'nbd_this_token_is_not_real_but_is_long_enough', { cursor: 0, operations: [] });
  assert.equal(bad.status, 401);

  const issued = issueToken(db, { name: 'PC A' });
  const ok = await sync(running.url, issued.token, { cursor: 0, operations: [] });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.cursor, 0);

  assert.equal(revokeToken(db, issued.deviceId), true);
  assert.equal(revokeToken(db, issued.deviceId), false);
  const revoked = await sync(running.url, issued.token, { cursor: 0, operations: [] });
  assert.equal(revoked.status, 401);
});

test('push, pull, tombstone propagation, idempotent retry and no resurrection', async t => {
  const { db, running } = await setup(t);
  const a = issueToken(db, { name: 'PC A' });
  const b = issueToken(db, { name: 'PC B' });
  const base = running.url;

  const create = await sync(base, a.token, { cursor: 0, operations: [putOp('op-create-0001', TASK_A, 0)] });
  assert.equal(create.status, 200);
  assert.equal(create.body.cursor, 1);
  assert.deepEqual(create.body.receipts, [{ opId: 'op-create-0001', status: 'accepted', version: 1 }]);
  assert.equal(create.body.changes.length, 1);
  assert.equal(create.body.changes[0].title, '准备周报');
  assert.equal(create.body.changes[0].version, 1);

  const pullB = await sync(base, b.token, { cursor: 0, operations: [] });
  assert.equal(pullB.body.cursor, 1);
  assert.equal(pullB.body.changes[0].id, TASK_A);

  const removed = await sync(base, b.token, {
    cursor: pullB.body.cursor,
    operations: [{ opId: 'op-delete-0002', taskId: TASK_A, kind: 'delete', baseVersion: 1 }],
  });
  assert.equal(removed.body.cursor, 2);
  assert.equal(removed.body.receipts[0].version, 2);
  assert.equal(typeof removed.body.changes[0].deletedAt, 'string');

  const pullA = await sync(base, a.token, { cursor: 1, operations: [] });
  assert.equal(pullA.body.cursor, 2);
  assert.equal(pullA.body.changes.length, 1);
  assert.equal(typeof pullA.body.changes[0].deletedAt, 'string');

  const retryDelete = await sync(base, b.token, {
    cursor: 2,
    operations: [{ opId: 'op-delete-0002', taskId: TASK_A, kind: 'delete', baseVersion: 1 }],
  });
  assert.equal(retryDelete.body.cursor, 2);
  assert.deepEqual(retryDelete.body.receipts, [{ opId: 'op-delete-0002', status: 'accepted', version: 2 }]);
  assert.deepEqual(retryDelete.body.changes, []);

  const retryOldCreate = await sync(base, a.token, { cursor: 1, operations: [putOp('op-create-0001', TASK_A, 0)] });
  assert.equal(retryOldCreate.body.cursor, 2);
  assert.deepEqual(retryOldCreate.body.receipts, [{ opId: 'op-create-0001', status: 'accepted', version: 1 }]);
  assert.equal(typeof retryOldCreate.body.changes[0].deletedAt, 'string');
});

test('concurrent devices add independently and each change is delivered once', async t => {
  const { db, running } = await setup(t);
  const a = issueToken(db, { name: 'PC A' });
  const b = issueToken(db, { name: 'PC B' });

  const first = await sync(running.url, a.token, { cursor: 0, operations: [putOp('op-a-create-01', TASK_A, 0)] });
  const second = await sync(running.url, b.token, {
    cursor: 1,
    operations: [putOp('op-b-create-01', TASK_B, 0, { title: '买牛奶', startDate: '2026-12-19', endDate: '2026-12-19' })],
  });
  assert.equal(first.body.cursor, 1);
  assert.equal(second.body.cursor, 2);
  assert.equal(second.body.changes.length, 1);
  assert.equal(second.body.changes[0].id, TASK_B);

  const pullA = await sync(running.url, a.token, { cursor: 1, operations: [] });
  assert.equal(pullA.body.cursor, 2);
  assert.deepEqual(pullA.body.changes.map(task => task.id), [TASK_B]);
  const pullB = await sync(running.url, b.token, { cursor: 2, operations: [] });
  assert.deepEqual(pullB.body.changes, []);
  assert.equal(pullB.body.cursor, 2);
});

test('task color defaults to automatic, accepts explicit theme tones, and rejects invalid values', async t => {
  const { db, running } = await setup(t);
  const token = issueToken(db, { name: 'Color device' }).token;

  const created = await sync(running.url, token, {
    cursor: 0,
    operations: [putOp('op-color-create1', TASK_A, 0, { color: 2 })],
  });
  assert.equal(created.status, 200);
  assert.equal(created.body.changes[0].color, 2);

  const updated = await sync(running.url, token, {
    cursor: 1,
    operations: [putOp('op-color-update1', TASK_A, 1, { title: '准备周报（改色）', color: null })],
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.changes[0].color, null);
  assert.equal(updated.body.changes[0].version, 2);

  const legacyStyle = await sync(running.url, token, {
    cursor: 2,
    operations: [putOp('op-color-legacy1', TASK_B, 0, { title: '旧客户端不带颜色' })],
  });
  assert.equal(legacyStyle.status, 200);
  assert.equal(legacyStyle.body.changes[0].color, null);
  assert.equal(db.prepare('SELECT color FROM tasks WHERE id = ?').get(TASK_A).color, null);
  assert.equal(db.prepare('SELECT color FROM tasks WHERE id = ?').get(TASK_B).color, null);

  for (const color of [-1, 4, 1.5, 'green', true]) {
    const invalid = await sync(running.url, token, {
      cursor: 3,
      operations: [putOp('op-color-invalid1', TASK_A, 2, { color })],
    });
    assert.equal(invalid.status, 400, `color ${String(color)} must be rejected`);
    assert.equal(invalid.body.error.code, 'invalid_request');
  }

  const custom = await sync(running.url, token, {
    cursor: 3,
    operations: [putOp('op-color-custom01', TASK_A, 2, { title: '准备周报（自选色）', color: '#7C5CFF' })],
  });
  assert.equal(custom.status, 200);
  assert.equal(custom.body.changes[0].color, '#7c5cff');
  assert.equal(custom.body.changes[0].version, 4);

  const canonical = await sync(running.url, token, {
    cursor: 4,
    operations: [putOp('op-color-custom02', TASK_A, 4, { title: '准备周报（自选色）', color: '#FF8800' })],
  });
  assert.equal(canonical.status, 200);
  assert.equal(canonical.body.changes[0].color, '#ff8800');
  assert.equal(canonical.body.changes[0].version, 5);

  for (const color of ['#fff', '#12345g', 'rgb(0,0,0)', '#1234567']) {
    const invalidCustom = await sync(running.url, token, {
      cursor: 5,
      operations: [putOp('op-color-badhex01', TASK_A, 5, { color })],
    });
    assert.equal(invalidCustom.status, 400, `hex color ${color} must be rejected`);
  }
});

test('an existing version-1 SQLite task table gains the nullable color column without losing its rows', async t => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'dsh-notebook-sqlite-migration-'));
  const file = path.join(dir, 'legacy.sqlite');
  const legacy = new DatabaseSync(file);
  legacy.exec(`
    CREATE TABLE tasks (
      notebook_id TEXT NOT NULL,
      id TEXT NOT NULL,
      title TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      deleted_at TEXT,
      version INTEGER NOT NULL,
      PRIMARY KEY (notebook_id, id)
    );
  `);
  legacy.prepare('INSERT INTO tasks VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?)')
    .run('nb_personal', TASK_A, '升级前的跨天事项', '2026-12-18', '2026-12-21', '2026-12-18T02:00:00.000Z', '2026-12-18T02:00:00.000Z', 7);
  legacy.close();
  t.after(() => rm(dir, { recursive: true, force: true }));

  const migrated = openDatabase(file);
  try {
    const columns = migrated.prepare('PRAGMA table_info(tasks)').all().map(column => column.name);
    assert.equal(columns.includes('color'), true);
    assert.equal(columns.includes('auto_tone'), true);
    assert.equal(columns.includes('start_time'), true);
    assert.equal(columns.includes('end_time'), true);
    assert.equal(columns.includes('completed_at'), true);
    const row = getTaskRow(migrated, 'nb_personal', TASK_A);
    const task = mapTaskRow(row);
    assert.equal(task.title, '升级前的跨天事项');
    assert.equal(task.version, 7);
    assert.equal(task.color, null);
    assert.equal(task.autoTone, null);
    assert.equal(task.startTime, null);
    assert.equal(task.endTime, null);
    assert.equal(task.completedAt, null);
  } finally {
    migrated.close();
  }
});

test('timed tasks round-trip start/end HH:mm, reject invalid pairs and can return to all-day', async t => {
  const { db, running } = await setup(t);
  const a = issueToken(db, { name: 'Timed A' });
  const b = issueToken(db, { name: 'Timed B' });
  const created = await sync(running.url, a.token, {
    cursor: 0,
    operations: [putOp('op-time-create01', TASK_A, 0, { startTime: '09:05', endTime: '10:30' })],
  });
  assert.equal(created.status, 200);
  assert.equal(created.body.changes[0].startTime, '09:05');
  assert.equal(created.body.changes[0].endTime, '10:30');
  assert.equal(created.body.changes[0].startDate, '2026-12-19');
  assert.equal(db.prepare('SELECT start_time, end_time FROM tasks WHERE id = ?').get(TASK_A).start_time, '09:05');
  const pulled = await sync(running.url, b.token, { cursor: 0, operations: [] });
  assert.equal(pulled.body.changes[0].startTime, '09:05');
  assert.equal(pulled.body.changes[0].endTime, '10:30');

  const crossMidnight = await sync(running.url, a.token, {
    cursor: 1,
    operations: [putOp('op-time-cross001', TASK_A, 1, { startDate: '2026-12-19', endDate: '2026-12-20', startTime: '23:40', endTime: '00:15' })],
  });
  assert.equal(crossMidnight.status, 200);
  assert.equal(crossMidnight.body.changes[0].endDate, '2026-12-20');
  assert.equal(crossMidnight.body.changes[0].endTime, '00:15');

  const backToAllDay = await sync(running.url, a.token, {
    cursor: 2,
    operations: [putOp('op-time-allday01', TASK_A, 2, { startTime: null, endTime: null })],
  });
  assert.equal(backToAllDay.status, 200);
  assert.equal(backToAllDay.body.changes[0].startTime, null);
  assert.equal(backToAllDay.body.changes[0].endTime, null);

  const invalidTimes = [
    { startTime: '09:00' },
    { endTime: '10:00' },
    { startTime: '9:00', endTime: '10:00' },
    { startTime: '24:00', endTime: '10:00' },
    { startTime: '09:60', endTime: '10:00' },
    { startDate: '2026-12-19', endDate: '2026-12-19', startTime: '09:00', endTime: '09:00' },
    { startDate: '2026-12-19', endDate: '2026-12-19', startTime: '10:00', endTime: '09:00' },
  ];
  for (const times of invalidTimes) {
    const invalid = await sync(running.url, a.token, {
      cursor: 3,
      operations: [putOp('op-time-invalid1', TASK_A, 3, times)],
    });
    assert.equal(invalid.status, 400, `times ${JSON.stringify(times)} must be rejected`);
  }
});

test('explicit completion is independent of the clock and syncs as a nullable timestamp', async t => {
  const { db, running } = await setup(t);
  const a = issueToken(db, { name: 'Done A' });
  const b = issueToken(db, { name: 'Done B' });
  const completedAt = '2026-12-22T14:30:00.000Z';
  const done = await sync(running.url, a.token, {
    cursor: 0,
    operations: [putOp('op-done-create1', TASK_A, 0, { completedAt })],
  });
  assert.equal(done.status, 200);
  assert.equal(done.body.changes[0].completedAt, completedAt);
  assert.equal(done.body.changes[0].endDate, '2026-12-21');
  assert.equal(db.prepare('SELECT completed_at FROM tasks WHERE id = ?').get(TASK_A).completed_at, completedAt);
  const pulled = await sync(running.url, b.token, { cursor: 0, operations: [] });
  assert.equal(pulled.body.changes[0].completedAt, completedAt);
  const reopened = await sync(running.url, b.token, {
    cursor: 1,
    operations: [putOp('op-done-reopen1', TASK_A, 1, { completedAt: null })],
  });
  assert.equal(reopened.status, 200);
  assert.equal(reopened.body.changes[0].completedAt, null);
  const invalid = await sync(running.url, a.token, {
    cursor: 2,
    operations: [putOp('op-done-invalid1', TASK_A, 2, { completedAt: 'yesterday' })],
  });
  assert.equal(invalid.status, 400);
});

test('balanced automatic tone metadata round-trips through sync and rejects values outside 0-7', async t => {
  const { db, running } = await setup(t);
  const token = issueToken(db, { name: 'Auto tone device' }).token;
  const created = await sync(running.url, token, {
    cursor: 0,
    operations: [putOp('op-autotone-create', TASK_A, 0, { color: null, autoTone: 5 })],
  });
  assert.equal(created.status, 200);
  assert.equal(created.body.changes[0].autoTone, 5);
  assert.equal(db.prepare('SELECT auto_tone FROM tasks WHERE id = ?').get(TASK_A).auto_tone, 5);

  const recolored = await sync(running.url, token, {
    cursor: 1,
    operations: [putOp('op-autotone-update', TASK_A, 1, { color: '#4f7df3', autoTone: 5 })],
  });
  assert.equal(recolored.status, 200);
  assert.equal(recolored.body.changes[0].color, '#4f7df3');
  assert.equal(recolored.body.changes[0].autoTone, 5);

  for (const autoTone of [-1, 8, 1.5, '3', true]) {
    const invalid = await sync(running.url, token, {
      cursor: 2,
      operations: [putOp('op-autotone-bad01', TASK_A, 2, { autoTone })],
    });
    assert.equal(invalid.status, 400, `autoTone ${String(autoTone)} must be rejected`);
  }
});

test('stale updates conflict explicitly and a version-based retry can overwrite or resurrect', async t => {
  const { db, running } = await setup(t);
  const a = issueToken(db, { name: 'PC A' });
  const b = issueToken(db, { name: 'PC B' });
  await sync(running.url, a.token, { cursor: 0, operations: [putOp('op-create-0001', TASK_A, 0)] });

  const bDelete = await sync(running.url, b.token, {
    cursor: 1,
    operations: [{ opId: 'op-b-delete-01', taskId: TASK_A, kind: 'delete', baseVersion: 1 }],
  });
  assert.equal(bDelete.body.cursor, 2);

  const stalePut = await sync(running.url, a.token, {
    cursor: 1,
    operations: [putOp('op-a-update-02', TASK_A, 1, { title: '准备周报（新）' })],
  });
  assert.equal(stalePut.status, 200);
  assert.equal(stalePut.body.receipts[0].status, 'conflict');
  assert.equal(stalePut.body.receipts[0].reason, 'version_mismatch');
  assert.equal(stalePut.body.receipts[0].current.version, 2);
  assert.equal(typeof stalePut.body.receipts[0].current.deletedAt, 'string');
  assert.equal(stalePut.body.cursor, 2);

  const retryWithCurrent = await sync(running.url, a.token, {
    cursor: 2,
    operations: [putOp('op-a-update-03', TASK_A, 2, { title: '准备周报（新）' })],
  });
  assert.equal(retryWithCurrent.body.receipts[0].status, 'accepted');
  assert.equal(retryWithCurrent.body.receipts[0].version, 3);
  assert.equal(retryWithCurrent.body.changes[0].deletedAt, null);
  assert.equal(retryWithCurrent.body.changes[0].title, '准备周报（新）');

  const bPull = await sync(running.url, b.token, { cursor: 2, operations: [] });
  assert.equal(bPull.body.changes[0].version, 3);
  assert.equal(bPull.body.changes[0].deletedAt, null);
  assert.equal(bPull.body.changes[0].title, '准备周报（新）');
});

test('request validation, cursor-ahead refusal and body limit', async t => {
  const { db, running } = await setup(t);
  const token = issueToken(db).token;
  const auth = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  const badDate = await sync(running.url, token, {
    cursor: 0,
    operations: [putOp('op-bad-date-01', TASK_A, 0, { startDate: '2026-02-30' })],
  });
  assert.equal(badDate.status, 400);
  assert.equal(badDate.body.error.code, 'invalid_request');

  const badOrder = await sync(running.url, token, {
    cursor: 0,
    operations: [putOp('op-bad-order-1', TASK_A, 0, { startDate: '2026-12-22', endDate: '2026-12-21' })],
  });
  assert.equal(badOrder.status, 400);

  const tooMany = await sync(running.url, token, {
    cursor: 0,
    operations: Array.from({ length: 201 }, (_, i) => putOp(`op-many-${String(i).padStart(6, '0')}`, TASK_A, 0)),
  });
  assert.equal(tooMany.status, 400);

  const ahead = await sync(running.url, token, { cursor: 99, operations: [] });
  assert.equal(ahead.status, 409);
  assert.equal(ahead.body.error.code, 'cursor_ahead');

  const badJson = await fetch(`${running.url}${SYNC_PATH}`, {
    method: 'POST',
    headers: auth,
    body: '{not json',
  });
  assert.equal(badJson.status, 400);

  const huge = JSON.stringify({ cursor: 0, operations: [], pad: 'x'.repeat(1024 * 1024 + 10) });
  const tooLarge = await fetch(`${running.url}${SYNC_PATH}`, { method: 'POST', headers: auth, body: huge });
  assert.equal(tooLarge.status, 413);
});

test('per-device sliding-window rate limit returns 429 without consuming another device quota', async t => {
  const { db, running } = await setup(t, { rateLimitPerMinute: 2 });
  const a = issueToken(db, { name: 'A' });
  const b = issueToken(db, { name: 'B' });
  assert.equal((await sync(running.url, a.token, { cursor: 0, operations: [] })).status, 200);
  assert.equal((await sync(running.url, a.token, { cursor: 0, operations: [] })).status, 200);
  const limited = await sync(running.url, a.token, { cursor: 0, operations: [] });
  assert.equal(limited.status, 429);
  assert.equal(limited.body.error.code, 'rate_limited');
  assert.equal((await sync(running.url, b.token, { cursor: 0, operations: [] })).status, 200);
});
