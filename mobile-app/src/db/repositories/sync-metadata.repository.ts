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
      last_updated_since?: string | null;
      schema_version: number;
      bootstrap_complete: number;
      last_sync_at: string | null;
      image_base_url?: string | null;
      metadata_json: string | null;
    }>(`SELECT * FROM sync_metadata WHERE key = 'sync' LIMIT 1;`);

    if (!row) {
      return {
        key: 'sync',
        lastCursor: null,
        lastUpdatedSince: null,
        schemaVersion: 2,
        bootstrapComplete: false,
        lastSyncAt: null,
        imageBaseUrl: null,
        metadataJson: null,
      };
    }

    return {
      key: row.key,
      lastCursor: row.last_cursor,
      lastUpdatedSince: row.last_updated_since || null,
      schemaVersion: row.schema_version,
      bootstrapComplete: row.bootstrap_complete === 1,
      lastSyncAt: row.last_sync_at,
      imageBaseUrl: row.image_base_url || null,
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

  async updateImageBaseUrl(url: string, dbParam?: IDatabase): Promise<void> {
    const db = await this.getDb(dbParam);
    await db.runAsync(
      `UPDATE sync_metadata
       SET image_base_url = ?
       WHERE key = 'sync';`,
      [url],
    );
  }

  async updateLastUpdatedSince(timestamp: string, dbParam?: IDatabase): Promise<void> {
    const db = await this.getDb(dbParam);
    await db.runAsync(
      `UPDATE sync_metadata
       SET last_updated_since = ?,
           last_sync_at = ?
       WHERE key = 'sync';`,
      [timestamp, new Date().toISOString()],
    );
  }

  async markBootstrapComplete(
    options:
      | {
          lastUpdatedSince?: string | null;
          schemaVersion?: number;
          cursor?: string | null;
          metadata?: Record<string, any>;
        }
      | string,
    metadataLegacy?: Record<string, any>,
    dbParam?: IDatabase,
  ): Promise<void> {
    const db = await this.getDb(dbParam);
    let cursorVal: string | null = null;
    let lastUpdatedSinceVal: string | null = null;
    let schemaVer = 2;
    let metaJson: string | null = null;

    if (typeof options === 'string') {
      cursorVal = options;
      metaJson = metadataLegacy ? JSON.stringify(metadataLegacy) : null;
    } else {
      cursorVal = options.cursor || null;
      lastUpdatedSinceVal = options.lastUpdatedSince || null;
      schemaVer = options.schemaVersion || 2;
      metaJson = options.metadata ? JSON.stringify(options.metadata) : null;
    }

    await db.runAsync(
      `UPDATE sync_metadata
       SET last_cursor = COALESCE(?, last_cursor),
           last_updated_since = COALESCE(?, last_updated_since),
           schema_version = ?,
           bootstrap_complete = 1,
           last_sync_at = ?,
           metadata_json = ?
       WHERE key = 'sync';`,
      [cursorVal, lastUpdatedSinceVal, schemaVer, new Date().toISOString(), metaJson],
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
           last_updated_since = NULL,
           bootstrap_complete = 0,
           last_sync_at = NULL,
           metadata_json = NULL
       WHERE key = 'sync';`,
    );
  }
}

export const syncMetadataRepository = new SyncMetadataRepository();
