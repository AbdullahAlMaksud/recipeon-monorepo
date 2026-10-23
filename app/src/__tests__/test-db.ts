import { Database } from 'bun:sqlite';
import type { IDatabase } from '@/db/types';
import { runMigrations } from '@/db/migrations';

/**
 * Creates an in-memory SQLite test database using bun:sqlite that adheres
 * to the exact same IDatabase interface used by Expo SQLite.
 */
export async function createTestDatabase(): Promise<IDatabase> {
  const db = new Database(':memory:');

  const adapter: IDatabase = {
    async execAsync(sql: string): Promise<void> {
      // In SQLite, exec can execute multiple statements separated by semicolons
      db.exec(sql);
    },

    async runAsync(sql: string, ...params: any[]): Promise<{ lastInsertRowId: number; changes: number }> {
      const flat = params.length === 1 && Array.isArray(params[0]) ? params[0] : params;
      const stmt = db.prepare(sql);
      const res = stmt.run(...flat);
      return {
        lastInsertRowId: Number(res.lastInsertRowid),
        changes: res.changes,
      };
    },

    async getAllAsync<T = any>(sql: string, ...params: any[]): Promise<T[]> {
      const flat = params.length === 1 && Array.isArray(params[0]) ? params[0] : params;
      const stmt = db.prepare(sql);
      return stmt.all(...flat) as T[];
    },

    async getFirstAsync<T = any>(sql: string, ...params: any[]): Promise<T | null> {
      const flat = params.length === 1 && Array.isArray(params[0]) ? params[0] : params;
      const stmt = db.prepare(sql);
      const result = stmt.get(...flat);
      return (result as T) ?? null;
    },

    async withTransactionAsync(task: () => Promise<void>): Promise<void> {
      db.run('BEGIN TRANSACTION;');
      try {
        await task();
        db.run('COMMIT;');
      } catch (err) {
        try {
          db.run('ROLLBACK;');
        } catch {
          // ignore rollback error if transaction was already terminated
        }
        throw err;
      }
    },
  };

  // Run all migrations to establish schema
  await runMigrations(adapter);

  return adapter;
}
