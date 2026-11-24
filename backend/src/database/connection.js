import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const sourceDirectory = path.dirname(fileURLToPath(import.meta.url));
const migrationPath = path.join(sourceDirectory, 'migrations', '001-initial.sql');

export function createDatabase(databasePath = process.env.DATABASE_PATH) {
  const resolvedPath = databasePath || path.resolve(sourceDirectory, '..', '..', 'data', 'taskflow.sqlite');

  if (resolvedPath !== ':memory:') {
    mkdirSync(path.dirname(resolvedPath), { recursive: true });
  }

  const database = new DatabaseSync(resolvedPath);
  database.exec('PRAGMA foreign_keys = ON');
  database.exec('PRAGMA journal_mode = WAL');
  database.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL
    )
  `);

  const migration = database.prepare(
    'SELECT version FROM schema_migrations WHERE version = ?',
  ).get('001-initial');

  if (!migration) {
    database.exec('BEGIN IMMEDIATE');

    try {
      database.exec(readFileSync(migrationPath, 'utf8'));
      database.prepare(
        'INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)',
      ).run('001-initial', new Date().toISOString());
      database.exec('COMMIT');
    } catch (error) {
      database.exec('ROLLBACK');
      database.close();
      throw error;
    }
  }

  return database;
}
