import { getDatabase } from '../connection';
import type { LocalSyncMetadata } from '../models';
import type { IDatabase } from '../types';

export class SyncMetadataRepository {
  private async getDb(db?: IDatabase): Promise<IDatabase> {
    return db || (await getDatabase());
  }

  async getMetadata(dbParam?: IDatabase): Promise<LocalSyncMetadata> {
    const db = await this.getDb(dbParam);
    const row = await db.getFirstAsync<{
      key: string;
      last_cursor: string | null;
      schema_version: number;
      bootstrap_complete: number;
      last_sync_at: string | null;
      metadata_json: string | null;
    }>(`SELECT * FROM sync_metadata WHERE key = 'sync' LIMIT 1;`);

    if (!row) {
      return {
        key: 'sync',
        lastCursor: null,
        schemaVersion: 2,
        bootstrapComplete: false,
        lastSyncAt: null,
        metadataJson: null,
      };
    }

    return {
      key: row.key,
      lastCursor: row.last_cursor,
      schemaVersion: row.schema_version,
      bootstrapComplete: row.bootstrap_complete === 1,
      lastSyncAt: row.last_sync_at,
      metadataJson: row.metadata_json,
    };
  }

  async updateCursor(cursor: string, dbParam?: IDatabase): Promise<void> {
    const db = await this.getDb(dbParam);
    await db.runAsync(
      `UPDATE sync_metadata
       SET last_cursor = ?,
           last_sync_at = ?
       WHERE key = 'sync';`,
      [cursor, new Date().toISOString()],
    );
  }

  async markBootstrapComplete(
    cursor: string,
    metadata?: Record<string, any>,
    dbParam?: IDatabase,
  ): Promise<void> {
    const db = await this.getDb(dbParam);
    const metaJson = metadata ? JSON.stringify(metadata) : null;
    await db.runAsync(
      `UPDATE sync_metadata
       SET last_cursor = ?,
           bootstrap_complete = 1,
           last_sync_at = ?,
           metadata_json = ?
       WHERE key = 'sync';`,
      [cursor, new Date().toISOString(), metaJson],
    );
  }

  async updateLastSyncTime(timestamp?: string, dbParam?: IDatabase): Promise<void> {
    const db = await this.getDb(dbParam);
    const ts = timestamp || new Date().toISOString();
    await db.runAsync(
      `UPDATE sync_metadata SET last_sync_at = ? WHERE key = 'sync';`,
      [ts],
    );
  }

  async resetSync(dbParam?: IDatabase): Promise<void> {
    const db = await this.getDb(dbParam);
    await db.runAsync(
      `UPDATE sync_metadata
       SET last_cursor = NULL,
           bootstrap_complete = 0,
           last_sync_at = NULL,
           metadata_json = NULL
       WHERE key = 'sync';`,
    );
  }
}

export const syncMetadataRepository = new SyncMetadataRepository();
