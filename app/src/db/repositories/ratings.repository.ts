import { getDatabase } from '../connection';
import type { LocalRating } from '../models';
import type { IDatabase } from '../types';

export class RatingsRepository {
  private async getDb(db?: IDatabase): Promise<IDatabase> {
    return db || (await getDatabase());
  }

  private mapRow(row: any): LocalRating {
    return {
      recipeId: row.recipe_id,
      installationId: row.installation_id,
      rating: Number(row.rating),
      userRating: row.user_rating != null ? Number(row.user_rating) : undefined,
      averageRating: row.average_rating != null ? Number(row.average_rating) : undefined,
      ratingCount: row.rating_count != null ? Number(row.rating_count) : undefined,
      isPendingSync: row.is_pending_sync === 1,
      syncedAt: row.synced_at || null,
      updatedAt: row.updated_at,
    };
  }

  async getRating(
    recipeId: string,
    installationId: string,
    dbParam?: IDatabase,
  ): Promise<LocalRating | null> {
    const db = await this.getDb(dbParam);
    const row = await db.getFirstAsync(
      `SELECT * FROM ratings
       WHERE recipe_id = ? AND installation_id = ?
       LIMIT 1;`,
      [recipeId, installationId],
    );
    return row ? this.mapRow(row) : null;
  }

  async saveRating(item: LocalRating, dbParam?: IDatabase): Promise<void> {
    const db = await this.getDb(dbParam);
    await db.runAsync(
      `INSERT INTO ratings (
        recipe_id, installation_id, rating, user_rating, average_rating,
        rating_count, is_pending_sync, synced_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(recipe_id, installation_id) DO UPDATE SET
        rating = excluded.rating,
        user_rating = excluded.user_rating,
        average_rating = COALESCE(excluded.average_rating, ratings.average_rating),
        rating_count = COALESCE(excluded.rating_count, ratings.rating_count),
        is_pending_sync = excluded.is_pending_sync,
        synced_at = excluded.synced_at,
        updated_at = excluded.updated_at;`,
      [
        item.recipeId,
        item.installationId,
        item.rating,
        item.userRating ?? item.rating,
        item.averageRating ?? null,
        item.ratingCount ?? null,
        item.isPendingSync ? 1 : 0,
        item.syncedAt || null,
        item.updatedAt || new Date().toISOString(),
      ],
    );
  }

  async getPendingRatings(dbParam?: IDatabase): Promise<LocalRating[]> {
    const db = await this.getDb(dbParam);
    const rows = await db.getAllAsync(
      `SELECT * FROM ratings WHERE is_pending_sync = 1 ORDER BY updated_at ASC;`,
    );
    return rows.map((r) => this.mapRow(r));
  }

  async markRatingSynced(
    recipeId: string,
    installationId: string,
    aggregates?: { averageRating: number; ratingCount: number },
    dbParam?: IDatabase,
  ): Promise<void> {
    const db = await this.getDb(dbParam);
    await db.runAsync(
      `UPDATE ratings
       SET is_pending_sync = 0,
           synced_at = ?,
           average_rating = COALESCE(?, average_rating),
           rating_count = COALESCE(?, rating_count),
           updated_at = ?
       WHERE recipe_id = ? AND installation_id = ?;`,
      [
        new Date().toISOString(),
        aggregates?.averageRating ?? null,
        aggregates?.ratingCount ?? null,
        new Date().toISOString(),
        recipeId,
        installationId,
      ],
    );
  }
}

export const ratingsRepository = new RatingsRepository();
