import { ObjectId, type Collection, type Document } from 'mongodb';
import { getDb, getRecipesCollection } from '../../../db';
import { INGREDIENTS_BY_ID, RECIPES } from '../../../catalog';
import { youtubeSearchUrl } from '../../../match';
import type { RecipeListQuery } from '../validators/recipes.validator';
import type {
  BundleRecipe,
  BundleRecipeIngredientRef,
  V2Recipe,
  V2RecipeIngredient,
} from '../types';
import { deriveImageKey } from '../utils/image';

export class RecipesRepository {
  private getCollection(): Collection<Document> | null {
    return getRecipesCollection();
  }

  /**
   * Safely normalize a raw DB or catalog recipe document into a typed V2Recipe (key-only)
   */
  mapDocToV2Recipe(doc: any): V2Recipe {
    const id = doc.slug || doc.id || doc.recipeId || String(doc._id || '');
    const slug = doc.slug || doc.id || doc.recipeId || id;
    const cover = (Array.isArray(doc.coverImages) && doc.coverImages[0]) || doc.image || '';

    const isAi = Boolean(
      doc.sourceType === 'ai' ||
      doc.source === 'ai' ||
      doc.isAi === true ||
      (typeof doc.recipeId === 'string' && doc.recipeId.startsWith('ai-')) ||
      (typeof doc.id === 'string' && doc.id.startsWith('ai-')),
    );

    // Derive relative image key (key only, NO full URL)
    const rawRecipeImage = doc.image || cover;
    const imageKey = deriveImageKey(rawRecipeImage, slug, 'recipe') || (rawRecipeImage && !rawRecipeImage.includes('/OWNER/') ? rawRecipeImage : null);

    const coverKeys: string[] = Array.isArray(doc.coverImages) && doc.coverImages.length > 0
      ? doc.coverImages.map((c: any) => deriveImageKey(c, slug, 'recipe') || c).filter(Boolean)
      : imageKey ? [imageKey] : [];

    const leanIngredients: V2RecipeIngredient[] = (doc.ingredients || []).map((i: any) => ({
      ingredientId: i.ingredientId || i.itemId || i.ingredientSlug || '',
      qtyBn: i.qtyBn || '',
      optional: Boolean(i.optional),
      staple: Boolean(i.staple),
    }));

    const nowIso = new Date().toISOString();
    const createdAt = doc.createdAt
      ? doc.createdAt instanceof Date
        ? doc.createdAt.toISOString()
        : String(doc.createdAt)
      : nowIso;
    const updatedAt = doc.updatedAt
      ? doc.updatedAt instanceof Date
        ? doc.updatedAt.toISOString()
        : String(doc.updatedAt)
      : createdAt;

    const videoQuery = doc.videoQuery || `${doc.nameBn} রেসিপি`;
    const videoUrl = doc.videoUrl || youtubeSearchUrl(videoQuery);

    return {
      _id: doc._id ? String(doc._id) : undefined,
      id,
      slug,
      nameBn: doc.nameBn,
      nameEn: doc.nameEn || '',
      emoji: doc.emoji,
      descriptionBn: doc.descriptionBn || '',
      cookTimeMin: Number(doc.cookTimeMin) || 30,
      servings: Number(doc.servings) || 2,
      difficulty: doc.difficulty || 'medium',
      sourceType: doc.sourceType === 'ai' || isAi ? 'ai' : 'manual',
      isVerified: Boolean(doc.isVerified),
      averageRating: typeof doc.averageRating === 'number' ? doc.averageRating : 0,
      ratingCount: typeof doc.ratingCount === 'number' ? Math.max(0, Math.floor(doc.ratingCount)) : 0,
      image: imageKey,
      coverImages: coverKeys,
      ingredients: leanIngredients,
      stepsBn: Array.isArray(doc.stepsBn) ? doc.stepsBn : [],
      tipsBn: doc.tipsBn || '',
      videoQuery,
      videoUrl,
      nutrition: doc.nutrition,
      createdAt,
      updatedAt,
      deletedAt: doc.deletedAt
        ? doc.deletedAt instanceof Date
          ? doc.deletedAt.toISOString()
          : String(doc.deletedAt)
        : null,
    };
  }

  /**
   * Normalize document into clean BundleRecipe for sync bundle
   */
  mapDocToBundleRecipe(doc: any): BundleRecipe {
    const id = doc.slug || doc.id || doc.recipeId || String(doc._id || '');
    const slug = doc.slug || doc.id || doc.recipeId || id;
    const cover = (Array.isArray(doc.coverImages) && doc.coverImages[0]) || doc.image || '';

    const isAi = Boolean(
      doc.sourceType === 'ai' ||
      doc.source === 'ai' ||
      doc.isAi === true ||
      (typeof doc.recipeId === 'string' && doc.recipeId.startsWith('ai-')) ||
      (typeof doc.id === 'string' && doc.id.startsWith('ai-')),
    );

    const rawRecipeImage = doc.image || cover;
    const imageKey = deriveImageKey(rawRecipeImage, slug, 'recipe') || (rawRecipeImage && !rawRecipeImage.includes('/OWNER/') ? rawRecipeImage : null);

    const coverKeys: string[] = Array.isArray(doc.coverImages) && doc.coverImages.length > 0
      ? doc.coverImages.map((c: any) => deriveImageKey(c, slug, 'recipe') || c).filter(Boolean)
      : imageKey ? [imageKey] : [];

    const ingredientRefs: BundleRecipeIngredientRef[] = (doc.ingredients || []).map((i: any) => ({
      ingredientId: i.ingredientId || i.itemId || i.ingredientSlug || '',
      qtyBn: i.qtyBn || '',
      optional: Boolean(i.optional),
      staple: Boolean(i.staple),
    }));

    const nowIso = new Date().toISOString();
    const updatedAt = doc.updatedAt
      ? doc.updatedAt instanceof Date
        ? doc.updatedAt.toISOString()
        : String(doc.updatedAt)
      : doc.createdAt
        ? doc.createdAt instanceof Date
          ? doc.createdAt.toISOString()
          : String(doc.createdAt)
        : nowIso;

    const videoQuery = doc.videoQuery || `${doc.nameBn} রেসিপি`;
    const videoUrl = doc.videoUrl || youtubeSearchUrl(videoQuery);

    return {
      id,
      slug,
      nameBn: doc.nameBn,
      nameEn: doc.nameEn || '',
      descriptionBn: doc.descriptionBn || '',
      cookTimeMin: Number(doc.cookTimeMin) || 30,
      servings: Number(doc.servings) || 2,
      difficulty: doc.difficulty || 'medium',
      sourceType: doc.sourceType === 'ai' || isAi ? 'ai' : 'manual',
      isVerified: Boolean(doc.isVerified),
      averageRating: typeof doc.averageRating === 'number' ? doc.averageRating : 0,
      ratingCount: typeof doc.ratingCount === 'number' ? Math.max(0, Math.floor(doc.ratingCount)) : 0,
      image: imageKey,
      coverImages: coverKeys,
      ingredientRefs,
      stepsBn: Array.isArray(doc.stepsBn) ? doc.stepsBn : [],
      tipsBn: doc.tipsBn || undefined,
      videoUrl,
      nutrition: doc.nutrition,
      updatedAt,
      deletedAt: doc.deletedAt
        ? doc.deletedAt instanceof Date
          ? doc.deletedAt.toISOString()
          : String(doc.deletedAt)
        : null,
    };
  }

  /**
   * Find recipe by id, slug, or MongoDB _id
   */
  async findById(id: string): Promise<V2Recipe | null> {
    const col = this.getCollection();
    if (col) {
      try {
        const conditions: any[] = [{ slug: id }, { id: id }, { _id: id }];
        if (ObjectId.isValid(id)) {
          conditions.push({ _id: new ObjectId(id) });
        }
        const doc = await col.findOne({ $or: conditions });
        if (doc) return this.mapDocToV2Recipe(doc);
      } catch (err) {
        console.warn('[RecipesRepository] findById error:', (err as Error).message);
      }
    }

    // In-memory fallback
    const fallback = RECIPES.find((r) => r.slug === id || r.id === id || r._id === id);
    return fallback ? this.mapDocToV2Recipe(fallback) : null;
  }

  /**
   * List recipes with pagination, filtering, and ingredient matching
   */
  async list(query: RecipeListQuery): Promise<{ items: V2Recipe[]; total: number }> {
    const col = this.getCollection();
    const search = query.search || query.q || '';
    const selectedIngredients = query.ingredients
      ? query.ingredients
          .split(',')
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean)
      : [];
    const selectedSet = new Set(selectedIngredients);

    if (col) {
      try {
        const filter: Record<string, any> = {};

        if (search) {
          const regex = new RegExp(search, 'i');
          filter.$or = [
            { nameBn: { $regex: regex } },
            { nameEn: { $regex: regex } },
            { slug: { $regex: regex } },
          ];
        }

        if (query.sourceType && query.sourceType !== 'all') {
          if (query.sourceType === 'ai') {
            filter.$or = [
              { sourceType: 'ai' },
              { source: 'ai' },
              { isAi: true },
            ];
          } else {
            filter.$and = [
              { sourceType: { $ne: 'ai' } },
              { source: { $ne: 'ai' } },
              { isAi: { $ne: true } },
            ];
          }
        }

        if (query.isVerified !== 'all') {
          filter.isVerified = query.isVerified === 'true';
        }

        if (selectedIngredients.length > 0) {
          filter.$or = [
            { 'ingredients.ingredientId': { $in: selectedIngredients } },
            { 'ingredients.ingredientSlug': { $in: selectedIngredients } },
            { 'ingredients.itemId': { $in: selectedIngredients } },
          ];
        }

        // Sorting
        const sortOptions: Record<string, 1 | -1> = {};
        const sortOrder = query.sortOrder === 'desc' ? -1 : 1;

        if (query.sortBy === 'time') {
          sortOptions.cookTimeMin = sortOrder;
        } else if (query.sortBy === 'rating') {
          sortOptions.averageRating = sortOrder;
          sortOptions.ratingCount = sortOrder;
        } else if (query.sortBy === 'createdAt') {
          sortOptions.createdAt = sortOrder;
        } else if (query.sortBy === 'difficulty') {
          sortOptions.difficulty = sortOrder;
        } else {
          sortOptions.nameBn = sortOrder;
        }

        const skip = (query.page - 1) * query.limit;
        const [docs, total] = await Promise.all([
          col.find(filter).sort(sortOptions).skip(skip).limit(query.limit).toArray(),
          col.countDocuments(filter),
        ]);

        return {
          items: docs.map((doc) => this.mapDocToV2Recipe(doc)),
          total,
        };
      } catch (err) {
        console.warn('[RecipesRepository] MongoDB list query error, using in-memory fallback:', (err as Error).message);
      }
    }

    // In-memory catalog fallback
    let list = RECIPES.map((r) => this.mapDocToV2Recipe(r));

    if (search) {
      const s = search.toLowerCase();
      list = list.filter(
        (r) =>
          r.nameBn.includes(s) ||
          r.nameEn.toLowerCase().includes(s) ||
          r.slug.toLowerCase().includes(s),
      );
    }

    if (query.sourceType !== 'all') {
      list = list.filter((r) => r.sourceType === query.sourceType);
    }

    if (query.isVerified !== 'all') {
      const verifiedBool = query.isVerified === 'true';
      list = list.filter((r) => r.isVerified === verifiedBool);
    }

    if (selectedSet.size > 0) {
      list = list.filter((r) =>
        r.ingredients.some(
          (i) =>
            selectedSet.has(i.ingredientId.toLowerCase()) ||
            Boolean(i.ingredientSlug && selectedSet.has(i.ingredientSlug.toLowerCase())),
        ),
      );
    }

    const sortOrder = query.sortOrder === 'desc' ? -1 : 1;
    list.sort((a, b) => {
      if (query.sortBy === 'time') {
        return (a.cookTimeMin - b.cookTimeMin) * sortOrder;
      }
      if (query.sortBy === 'rating') {
        return (a.averageRating - b.averageRating) * sortOrder;
      }
      if (query.sortBy === 'createdAt') {
        return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * sortOrder;
      }
      return a.nameBn.localeCompare(b.nameBn) * sortOrder;
    });

    const total = list.length;
    const skip = (query.page - 1) * query.limit;
    const items = list.slice(skip, skip + query.limit);

    return { items, total };
  }

  /**
   * Get all recipes for sync bootstrap
   */
  async getAllForSync(page?: number, limit?: number): Promise<{ items: V2Recipe[]; total: number }> {
    const col = this.getCollection();
    if (col) {
      try {
        const total = await col.countDocuments({});
        let cursor = col.find({}).sort({ _id: 1 });
        if (page && limit) {
          cursor = cursor.skip((page - 1) * limit).limit(limit);
        }
        const docs = await cursor.toArray();
        return {
          items: docs.map((doc) => this.mapDocToV2Recipe(doc)),
          total,
        };
      } catch (err) {
        console.warn('[RecipesRepository] getAllForSync error:', (err as Error).message);
      }
    }

    const all = RECIPES.map((r) => this.mapDocToV2Recipe(r));
    if (page && limit) {
      const skip = (page - 1) * limit;
      return {
        items: all.slice(skip, skip + limit),
        total: all.length,
      };
    }
    return { items: all, total: all.length };
  }

  /**
   * Update recipe verification status
   */
  async updateVerification(id: string, isVerified: boolean): Promise<V2Recipe | null> {
    const col = this.getCollection();
    const updatedAt = new Date();

    if (col) {
      try {
        const conditions: any[] = [{ slug: id }, { id: id }, { _id: id }];
        if (ObjectId.isValid(id)) {
          conditions.push({ _id: new ObjectId(id) });
        }

        const res = await col.findOneAndUpdate(
          { $or: conditions },
          { $set: { isVerified, updatedAt } },
          { returnDocument: 'after' },
        );

        if (res) return this.mapDocToV2Recipe(res);
      } catch (err) {
        console.warn('[RecipesRepository] updateVerification error:', (err as Error).message);
      }
    }

    // In-memory fallback
    const target = RECIPES.find((r) => r.slug === id || r.id === id || r._id === id);
    if (target) {
      (target as any).isVerified = isVerified;
      (target as any).updatedAt = updatedAt;
      return this.mapDocToV2Recipe(target);
    }

    return null;
  }

  /**
   * Update recipe rating aggregates
   */
  async updateRatingAggregate(
    id: string,
    averageRating: number,
    ratingCount: number,
  ): Promise<V2Recipe | null> {
    const col = this.getCollection();
    const updatedAt = new Date();

    if (col) {
      try {
        const conditions: any[] = [{ slug: id }, { id: id }, { _id: id }];
        if (ObjectId.isValid(id)) {
          conditions.push({ _id: new ObjectId(id) });
        }

        const res = await col.findOneAndUpdate(
          { $or: conditions },
          { $set: { averageRating, ratingCount, updatedAt } },
          { returnDocument: 'after' },
        );

        if (res) return this.mapDocToV2Recipe(res);
      } catch (err) {
        console.warn('[RecipesRepository] updateRatingAggregate error:', (err as Error).message);
      }
    }

    const target = RECIPES.find((r) => r.slug === id || r.id === id || r._id === id);
    if (target) {
      (target as any).averageRating = averageRating;
      (target as any).ratingCount = ratingCount;
      (target as any).updatedAt = updatedAt;
      return this.mapDocToV2Recipe(target);
    }

    return null;
  }

  /**
   * Ensure a recipe exists in the database. If not found, creates a stub recipe
   * so ratings, reviews, and sync records can be attached to it (e.g. AI-generated recipes).
   */
  async ensureRecipe(id: string, nameBn?: string, sourceType: string = 'ai'): Promise<V2Recipe> {
    const existing = await this.findById(id);
    if (existing) return existing;

    const col = this.getCollection();
    const now = new Date();
    const newDoc = {
      id,
      slug: id,
      nameBn: nameBn || id,
      nameEn: '',
      descriptionBn: '',
      cookTimeMin: 25,
      servings: 2,
      difficulty: 'easy',
      sourceType: sourceType === 'ai' ? 'ai' : 'manual',
      isVerified: false,
      averageRating: 0,
      ratingCount: 0,
      image: '',
      coverImages: [],
      ingredients: [],
      stepsBn: [],
      createdAt: now,
      updatedAt: now,
    };

    if (col) {
      try {
        await col.updateOne(
          { $or: [{ slug: id }, { id: id }] },
          { $setOnInsert: newDoc },
          { upsert: true },
        );
        const created = await col.findOne({ $or: [{ slug: id }, { id: id }] });
        if (created) return this.mapDocToV2Recipe(created);
      } catch (err) {
        console.warn('[RecipesRepository] ensureRecipe mongo error:', (err as Error).message);
      }
    }

    // In-memory fallback
    RECIPES.push(newDoc as any);
    return this.mapDocToV2Recipe(newDoc);
  }

  /**
   * Get recipes for bundle sync (full or incremental)
   */
  async getBundleRecipes(updatedSince?: Date): Promise<BundleRecipe[]> {
    const col = this.getCollection();
    if (col) {
      try {
        const filter: Record<string, any> = {};
        if (updatedSince) {
          filter.$or = [
            { updatedAt: { $gte: updatedSince } },
            { createdAt: { $gte: updatedSince } },
          ];
        }
        const docs = await col.find(filter).toArray();
        if (docs.length > 0 || updatedSince) {
          return docs.map((doc) => this.mapDocToBundleRecipe(doc));
        }
      } catch (err) {
        console.warn('[RecipesRepository] getBundleRecipes error:', (err as Error).message);
      }
    }

    let list = RECIPES.map((r) => this.mapDocToBundleRecipe(r));
    if (updatedSince) {
      list = list.filter((r) => new Date(r.updatedAt).getTime() >= updatedSince.getTime());
    }
    return list;
  }

  /**
   * Get deleted recipe IDs since timestamp
   */
  async getDeletedRecipeIds(updatedSince?: Date): Promise<string[]> {
    if (!updatedSince) return [];
    const db = getDb();
    const ids = new Set<string>();

    if (db) {
      try {
        const changesCol = db.collection('sync_changes');
        const docs = await changesCol
          .find({
            entityType: 'recipe',
            operation: 'delete',
            timestamp: { $gte: updatedSince },
          })
          .toArray();
        for (const d of docs) {
          if (d.entityId) ids.add(String(d.entityId));
        }
      } catch {}

      try {
        const col = this.getCollection();
        if (col) {
          const tombstones = await col
            .find({ deletedAt: { $gte: updatedSince } })
            .project({ slug: 1, id: 1 })
            .toArray();
          for (const d of tombstones) {
            ids.add(d.slug || d.id || String(d._id));
          }
        }
      } catch {}
    }

    return Array.from(ids).slice(0, 500);
  }

  /**
   * Delete a recipe by ID (used for tombstone change tracking)
   */
  async deleteById(id: string): Promise<boolean> {
    const col = this.getCollection();
    if (col) {
      try {
        const conditions: any[] = [{ slug: id }, { id: id }, { _id: id }];
        if (ObjectId.isValid(id)) {
          conditions.push({ _id: new ObjectId(id) });
        }
        const res = await col.deleteOne({ $or: conditions });
        return (res.deletedCount || 0) > 0;
      } catch (err) {
        console.warn('[RecipesRepository] deleteById error:', (err as Error).message);
      }
    }

    const idx = RECIPES.findIndex((r) => r.slug === id || r.id === id || r._id === id);
    if (idx !== -1) {
      RECIPES.splice(idx, 1);
      return true;
    }
    return false;
  }
}

export const recipesRepository = new RecipesRepository();

