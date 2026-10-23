import type { Collection, Document } from 'mongodb';
import { getDb } from '../../../db';
import type { V2Rating } from '../types';

const inMemoryRatings = new Map<string, V2Rating>();

export class RatingsRepository {
  private getCollection(): Collection<Document> | null {
    const db = getDb();
    return db ? db.collection('ratings') : null;
  }

  private getCompositeKey(recipeId: string, installationId: string): string {
    return `${recipeId}::${installationId}`;
  }

  /**
   * Create or update a rating for (recipeId, installationId)
   */
  async upsertRating(
    recipeId: string,
    installationId: string,
    rating: number,
  ): Promise<V2Rating> {
    const col = this.getCollection();
    const now = new Date();

    if (col) {
      try {
        await col.updateOne(
          { recipeId, installationId },
          {
            $set: { rating, updatedAt: now },
            $setOnInsert: { createdAt: now },
          },
          { upsert: true },
        );

        const doc: any = await col.findOne({ recipeId, installationId });
        if (doc) {
          return {
            _id: String(doc._id),
            recipeId: doc.recipeId,
            installationId: doc.installationId,
            rating: doc.rating,
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
          };
        }
      } catch (err) {
        console.warn('[RatingsRepository] upsertRating MongoDB error, using memory fallback:', (err as Error).message);
      }
    }

    const key = this.getCompositeKey(recipeId, installationId);
    const existing = inMemoryRatings.get(key);
    const item: V2Rating = {
      recipeId,
      installationId,
      rating,
      createdAt: existing ? existing.createdAt : now,
      updatedAt: now,
    };
    inMemoryRatings.set(key, item);
    return item;
  }

  /**
   * Find existing rating by recipeId and installationId
   */
  async findByRecipeAndInstallation(
    recipeId: string,
    installationId: string,
  ): Promise<V2Rating | null> {
    const col = this.getCollection();
    if (col) {
      try {
        const doc: any = await col.findOne({ recipeId, installationId });
        if (doc) {
          return {
            _id: String(doc._id),
            recipeId: doc.recipeId,
            installationId: doc.installationId,
            rating: doc.rating,
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
          };
        }
      } catch {}
    }

    return inMemoryRatings.get(this.getCompositeKey(recipeId, installationId)) || null;
  }

  /**
   * Calculate aggregated ratingCount and averageRating for a recipe
   */
  async calculateAggregates(
    recipeId: string,
  ): Promise<{ averageRating: number; ratingCount: number }> {
    const col = this.getCollection();
    if (col) {
      try {
        const stats = await col
          .aggregate([
            { $match: { recipeId } },
            {
              $group: {
                _id: '$recipeId',
                count: { $sum: 1 },
                avg: { $avg: '$rating' },
              },
            },
          ])
          .toArray();

        if (stats.length > 0 && stats[0]) {
          const count = Number(stats[0].count) || 0;
          const avg = Number(stats[0].avg) || 0;
          const roundedAvg = Math.round(avg * 10) / 10;
          return { averageRating: roundedAvg, ratingCount: count };
        }
        return { averageRating: 0, ratingCount: 0 };
      } catch (err) {
        console.warn('[RatingsRepository] calculateAggregates error:', (err as Error).message);
      }
    }

    // In-memory calculation
    const recipeRatings: V2Rating[] = [];
    for (const r of inMemoryRatings.values()) {
      if (r.recipeId === recipeId) {
        recipeRatings.push(r);
      }
    }

    if (recipeRatings.length === 0) {
      return { averageRating: 0, ratingCount: 0 };
    }

    const total = recipeRatings.reduce((sum, r) => sum + r.rating, 0);
    const avg = total / recipeRatings.length;
    return {
      averageRating: Math.round(avg * 10) / 10,
      ratingCount: recipeRatings.length,
    };
  }

  clearInMemory() {
    inMemoryRatings.clear();
  }
}

export const ratingsRepository = new RatingsRepository();
