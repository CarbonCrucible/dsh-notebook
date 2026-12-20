import path from 'node:path';
import { DEFAULT_NOTEBOOK_ID, issueToken, listDevices, openDatabase, revokeToken } from './db.js';

function option(name, fallback) {
  const index = process.argv.indexOf(name);
  if (index === -1) return fallback;
  const value = process.argv[index + 1];
  if (value === undefined || value.startsWith('--')) throw new Error(`missing value for ${name}`);
  return value;
}

function databasePath() {
  const explicit = option('--db', undefined);
  if (explicit) return path.resolve(explicit);
  if (process.env.NOTEBOOK_DB?.trim()) return process.env.NOTEBOOK_DB.trim();
  const dataDir = process.env.DATA_DIR?.trim() || path.resolve('data');
  return path.join(dataDir, 'notebook.sqlite');
}

function usage() {
  console.log(`Usage:
  node server/admin.js issue-token [--name <device name>] [--notebook <id>] [--db <path>]
  node server/admin.js list-devices [--db <path>]
  node server/admin.js revoke-token --id <device id> [--db <path>]

The issued token is printed once. Store it in the notebook settings; the server keeps only its hash.`);
}

const command = process.argv[2];
if (!command || command === '--help' || command === 'help') {
  usage();
  process.exit(0);
}

let db;
try {
  db = openDatabase(databasePath());
  if (command === 'issue-token') {
    const name = option('--name', '未命名设备');
    const notebookId = option('--notebook', DEFAULT_NOTEBOOK_ID);
    const issued = issueToken(db, { notebookId, name });
    console.log(`Device: ${issued.deviceId}`);
    console.log(`Notebook: ${issued.notebookId}`);
    console.log(`Name: ${issued.name}`);
    console.log(`Token (shown once): ${issued.token}`);
  } else if (command === 'list-devices') {
    const devices = listDevices(db);
    if (devices.length === 0) console.log('No devices.');
    for (const device of devices) {
      console.log(`${device.deviceId}\t${device.name}\tcreated=${device.createdAt}\tlastSeen=${device.lastSeenAt ?? '-'}\trevoked=${device.revokedAt ?? '-'}`);
    }
  } else if (command === 'revoke-token') {
    const id = option('--id', '');
    if (!id) throw new Error('--id is required');
    if (revokeToken(db, id)) console.log(`Revoked ${id}`);
    else {
      console.error(`No active device with id ${id}`);
      process.exitCode = 1;
    }
  } else {
    usage();
    process.exitCode = 2;
  }
} catch (error) {
  console.error(`Admin command failed: ${error instanceof Error ? error.message : 'unknown error'}`);
  process.exitCode = 1;
} finally {
  db?.close();
}
