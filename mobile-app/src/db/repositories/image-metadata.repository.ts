import { getDatabase } from '../connection';
import type { LocalImageMetadata } from '../models';
import type { IDatabase } from '../types';

export class ImageMetadataRepository {
  private async getDb(db?: IDatabase): Promise<IDatabase> {
    return db || (await getDatabase());
  }

  private mapRow(row: any): LocalImageMetadata {
    return {
      imageKey: row.image_key,
      version: row.version || null,
      localUri: row.local_uri || null,
      downloadStatus: row.download_status || 'idle',
      fileSize: row.file_size != null ? Number(row.file_size) : null,
      lastVerifiedAt: row.last_verified_at || null,
      updatedAt: row.updated_at,
    };
  }

  async getMetadata(imageKey: string, dbParam?: IDatabase): Promise<LocalImageMetadata | null> {
    const db = await this.getDb(dbParam);
    const row = await db.getFirstAsync(
      `SELECT * FROM image_metadata WHERE image_key = ? LIMIT 1;`,
      [imageKey],
    );
    return row ? this.mapRow(row) : null;
  }

  async upsertMetadata(item: LocalImageMetadata, dbParam?: IDatabase): Promise<void> {
    const db = await this.getDb(dbParam);
    await db.runAsync(
      `INSERT INTO image_metadata (
        image_key, version, local_uri, download_status, file_size, last_verified_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(image_key) DO UPDATE SET
        version = COALESCE(excluded.version, image_metadata.version),
        local_uri = COALESCE(excluded.local_uri, image_metadata.local_uri),
        download_status = excluded.download_status,
        file_size = COALESCE(excluded.file_size, image_metadata.file_size),
        last_verified_at = COALESCE(excluded.last_verified_at, image_metadata.last_verified_at),
        updated_at = excluded.updated_at;`,
      [
        item.imageKey,
        item.version || null,
        item.localUri || null,
        item.downloadStatus,
        item.fileSize ?? null,
        item.lastVerifiedAt || null,
        item.updatedAt || new Date().toISOString(),
      ],
    );
  }

  async deleteMetadata(imageKey: string, dbParam?: IDatabase): Promise<void> {
    const db = await this.getDb(dbParam);
    await db.runAsync(`DELETE FROM image_metadata WHERE image_key = ?;`, [imageKey]);
  }

  async listAll(dbParam?: IDatabase): Promise<LocalImageMetadata[]> {
    const db = await this.getDb(dbParam);
    const rows = await db.getAllAsync(`SELECT * FROM image_metadata ORDER BY updated_at DESC;`);
    return rows.map((r) => this.mapRow(r));
  }

  async listCompleted(dbParam?: IDatabase): Promise<LocalImageMetadata[]> {
    const db = await this.getDb(dbParam);
    const rows = await db.getAllAsync(
      `SELECT * FROM image_metadata WHERE download_status = 'completed';`,
    );
    return rows.map((r) => this.mapRow(r));
  }
}

export const imageMetadataRepository = new ImageMetadataRepository();
