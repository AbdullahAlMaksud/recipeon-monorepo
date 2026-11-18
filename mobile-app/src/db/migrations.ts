import type { IDatabase } from './types';
import { SCHEMA_V1_STATEMENTS, SCHEMA_V2_STATEMENTS } from './schema';

export interface Migration {
  version: number;
  name: string;
  up: (db: IDatabase) => Promise<void>;
}

export const MIGRATIONS: Migration[] = [
  {
    version: 1,
    name: 'initial_v2_offline_schema',
    up: async (db: IDatabase) => {
      for (const statement of SCHEMA_V1_STATEMENTS) {
        await db.execAsync(statement);
      }

      // Initialize sync_metadata singleton record if not present
      await db.runAsync(
        `INSERT OR IGNORE INTO sync_metadata (key, last_cursor, schema_version, bootstrap_complete, last_sync_at, metadata_json)
         VALUES ('sync', NULL, 2, 0, NULL, NULL);`,
      );
    },
  },
  {
    version: 2,
    name: 'add_user_saved_and_history_tables',
    up: async (db: IDatabase) => {
      for (const statement of SCHEMA_V2_STATEMENTS) {
        await db.execAsync(statement);
      }
    },
  },
  {
    version: 3,
    name: 'add_sync_bundle_and_dynamic_image_columns',
    up: async (db: IDatabase) => {
      try {
        await db.execAsync(`ALTER TABLE sync_metadata ADD COLUMN last_updated_since TEXT;`);
      } catch {}
      try {
        await db.execAsync(`ALTER TABLE sync_metadata ADD COLUMN image_base_url TEXT;`);
      } catch {}
    },
  },
];

/**
 * Run all pending database migrations in chronological order.
 */
export async function runMigrations(db: IDatabase): Promise<number[]> {
  // Ensure migration tracking table exists first
  await db.execAsync(
    `CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      applied_at TEXT NOT NULL
    );`,
  );

  const appliedRows = await db.getAllAsync<{ version: number }>(
    `SELECT version FROM schema_migrations ORDER BY version ASC;`,
  );
  const appliedVersions = new Set(appliedRows.map((r) => r.version));
  const newlyApplied: number[] = [];

  for (const migration of MIGRATIONS) {
    if (!appliedVersions.has(migration.version)) {
      if (__DEV__) {
        console.log(`[db] Applying migration v${migration.version}: ${migration.name}`);
      }

      await db.withTransactionAsync(async () => {
        await migration.up(db);
        await db.runAsync(
          `INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?);`,
          [migration.version, new Date().toISOString()],
        );
      });

      newlyApplied.push(migration.version);
    }
  }

  return newlyApplied;
}
