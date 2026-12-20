import path from 'node:path';
import { openDatabase } from './db.js';
import { listenSyncServer } from './app.js';

const host = process.env.HOST?.trim() || '127.0.0.1';
const port = Number(process.env.PORT ?? 8787);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('[dsh-notebook-sync] invalid PORT');
  process.exit(1);
}
const dataDir = process.env.DATA_DIR?.trim() || path.resolve('data');
const dbPath = process.env.NOTEBOOK_DB?.trim() || path.join(dataDir, 'notebook.sqlite');

const db = openDatabase(dbPath);
const running = await listenSyncServer({ db, host, port });
console.log(`[dsh-notebook-sync] listening on ${running.url} (database: ${dbPath})`);

let stopping = false;
async function shutdown(signal) {
  if (stopping) return;
  stopping = true;
  console.log(`[dsh-notebook-sync] ${signal} received, closing`);
  try {
    await running.close();
    db.close();
    process.exit(0);
  } catch (error) {
    console.error('[dsh-notebook-sync] shutdown failed:', error instanceof Error ? error.message : 'unknown error');
    process.exit(1);
  }
}
process.on('SIGTERM', () => { void shutdown('SIGTERM'); });
process.on('SIGINT', () => { void shutdown('SIGINT'); });
