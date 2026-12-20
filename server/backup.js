import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync, backup } from 'node:sqlite';

function stamp() {
  return new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
}

const dataDir = process.env.DATA_DIR?.trim() || path.resolve('data');
const sourcePath = process.env.NOTEBOOK_DB?.trim() || path.join(dataDir, 'notebook.sqlite');
const destination = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(dataDir, 'backups', `notebook-${stamp()}.sqlite`);

if (!fs.existsSync(sourcePath)) {
  console.error(`Database does not exist: ${sourcePath}`);
  process.exit(1);
}
if (fs.existsSync(destination)) {
  console.error(`Refusing to overwrite an existing backup: ${destination}`);
  process.exit(1);
}
fs.mkdirSync(path.dirname(destination), { recursive: true });

const source = new DatabaseSync(sourcePath, { readOnly: true });
try {
  const totalPages = await backup(source, destination);
  const check = new DatabaseSync(destination, { readOnly: true });
  try {
    const result = check.prepare('PRAGMA integrity_check').get();
    const verified = result && Object.values(result)[0] === 'ok';
    if (!verified) throw new Error('backup integrity check failed');
    const tasks = check.prepare('SELECT COUNT(*) AS count FROM tasks').get();
    console.log(`Backup created: ${destination}`);
    console.log(`Pages copied: ${totalPages}; integrity: ok; tasks/tombstones stored: ${tasks.count}`);
  } finally {
    check.close();
  }
} catch (error) {
  console.error(`Backup failed: ${error instanceof Error ? error.message : 'unknown error'}`);
  process.exitCode = 1;
} finally {
  source.close();
}
