import * as SQLite from 'expo-sqlite';
import { runMigrations } from './migrations';
import type { IDatabase } from './types';

let dbInstance: IDatabase | null = null;
let initPromise: Promise<IDatabase> | null = null;

/**
 * Configure or override the database instance (useful for unit/integration tests).
 */
export function setDatabaseInstance(db: IDatabase | null): void {
  dbInstance = db;
  initPromise = null;
}

/**
 * Get or initialize the active SQLite database instance and execute migrations.
 */
export async function getDatabase(): Promise<IDatabase> {
  if (dbInstance) {
    return dbInstance;
  }

  if (initPromise) {
    return initPromise;
  }

  const promise = (async (): Promise<IDatabase> => {
    try {
      const sqliteDb = await SQLite.openDatabaseAsync('rannabanna.db');
      await runMigrations(sqliteDb);
      dbInstance = sqliteDb;
      return sqliteDb;
    } catch (err) {
      initPromise = null;
      console.error('[db] Failed to initialize SQLite database:', err);
      throw err;
    }
  })();

  initPromise = promise;
  return promise;
}

/**
 * Helper to close or reset connection.
 */
export async function closeDatabase(): Promise<void> {
  if (dbInstance && 'closeAsync' in (dbInstance as any)) {
    await (dbInstance as any).closeAsync();
  }
  dbInstance = null;
  initPromise = null;
}
