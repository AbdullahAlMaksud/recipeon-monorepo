import { recipesRepository } from '../repositories/recipes.repository';
import { ingredientsRepository } from '../repositories/ingredients.repository';
import { syncRepository } from '../repositories/sync.repository';
import { decodeCursor, encodeCursor } from '../utils/cursor';
import type {
  BootstrapResponse,
  BundleResponse,
  ChangesResponse,
  V2Pagination,
  V2RecipeIngredientRelation,
} from '../types';

export class SyncService {
  /**
   * Produce initial offline bootstrap dataset with consistent snapshot revision cursor
   */
  async getBootstrap(page?: number, limit?: number): Promise<BootstrapResponse> {
    // 1. Snapshot revision sequence at the moment of bootstrap creation
    const snapshotSeq = await syncRepository.getLatestSeq();
    const cursor = encodeCursor(snapshotSeq);

    // 2. Fetch recipes (supports chunked/paginated download)
    const { items: recipes, total: totalRecipes } = await recipesRepository.getAllForSync(page, limit);

    // 3. Fetch ingredients and categories
    const ingredients = await ingredientsRepository.getAllForSync();
    const categories = await ingredientsRepository.getCategories();

    // 4. Flatten recipe-ingredient relations for instant offline relational filtering
    const recipeIngredients: V2RecipeIngredientRelation[] = [];
    for (const r of recipes) {
      for (const ing of r.ingredients) {
        recipeIngredients.push({
          recipeId: r.id,
          ingredientId: ing.ingredientId || ing.ingredientSlug || '',
          qtyBn: ing.qtyBn,
          optional: ing.optional,
          staple: ing.staple,
        });
      }
    }

    let pagination: V2Pagination | undefined;
    if (page && limit) {
      const totalPages = Math.ceil(totalRecipes / limit) || 1;
      pagination = {
        total: totalRecipes,
        page,
        limit,
        totalPages,
        hasNextPage: page * limit < totalRecipes,
        hasPrevPage: page > 1,
      };
    }

    return {
      recipes,
      ingredients,
      categories,
      recipeIngredients,
      metadata: {
        cursor,
        serverTime: new Date().toISOString(),
        totalRecipes,
        totalIngredients: ingredients.length,
        schemaVersion: 2,
        isComplete: pagination ? !pagination.hasNextPage : true,
        nextPage: pagination?.hasNextPage ? (page || 1) + 1 : null,
      },
      ...(pagination ? { pagination } : {}),
    };
  }

  /**
   * Deterministic incremental synchronization feed
   */
  async getChanges(
    rawCursor?: string,
    limit: number = 50,
  ): Promise<
    | { data: ChangesResponse }
    | { error: 'invalid_cursor'; message: string }
    | { error: 'cursor_expired'; message: string; requiresBootstrap: true }
  > {
    const decoded = decodeCursor(rawCursor);
    if (!decoded.valid) {
      if (decoded.isExpired) {
        return {
          error: 'cursor_expired',
          message: decoded.error || 'Cursor has expired. A fresh bootstrap sync is required.',
          requiresBootstrap: true,
        };
      }
      return { error: 'invalid_cursor', message: decoded.error || 'Invalid cursor format' };
    }

    const fromSeq = decoded.cursor.seq;

    // Check if cursor sequence has been purged from retained change history
    if (fromSeq > 0) {
      const minAvailable = await syncRepository.getMinSeq();
      const latest = await syncRepository.getLatestSeq();
      if (fromSeq < minAvailable && latest >= minAvailable) {
        return {
          error: 'cursor_expired',
          message: `The supplied cursor sequence (${fromSeq}) is older than the retained history (${minAvailable}). A fresh bootstrap is required.`,
          requiresBootstrap: true,
        };
      }
    }

    const safeLimit = Math.max(1, Math.min(200, limit));

    // Fetch changes strictly greater than fromSeq
    const changes = await syncRepository.getChangesSince(fromSeq, safeLimit);

    let nextSeq = fromSeq;
    if (changes.length > 0) {
      nextSeq = changes[changes.length - 1]!.seq;
    } else {
      const latest = await syncRepository.getLatestSeq();
      nextSeq = Math.max(fromSeq, latest);
    }

    const nextCursor = encodeCursor(nextSeq);
    const remainingCount = await syncRepository.countChangesSince(nextSeq);
    const hasMore = remainingCount > 0;

    return {
      data: {
        changes,
        nextCursor,
        hasMore,
        serverTime: new Date().toISOString(),
      },
    };
  }

  /**
   * Unified, production-grade sync bundle (full or incremental)
   */
  async getBundle(updatedSinceStr?: string, schemaVersionParam?: number): Promise<BundleResponse> {
    const CURRENT_SCHEMA_VERSION = 2;
    let updatedSince: Date | undefined;

    // Check schemaVersion: if client provides schemaVersion !== 2, force full sync
    const forceFullSync = schemaVersionParam !== undefined && schemaVersionParam !== CURRENT_SCHEMA_VERSION;

    if (!forceFullSync && updatedSinceStr) {
      const parsed = new Date(updatedSinceStr);
      if (!isNaN(parsed.getTime())) {
        updatedSince = parsed;
      }
    }

    const isIncremental = Boolean(updatedSince);

    const [recipes, ingredients, deletedRecipeIds, deletedIngredientIds, allRecipes, allIngredients] = await Promise.all([
      recipesRepository.getBundleRecipes(updatedSince),
      ingredientsRepository.getBundleIngredients(updatedSince),
      recipesRepository.getDeletedRecipeIds(updatedSince),
      ingredientsRepository.getDeletedIngredientIds(updatedSince),
      isIncremental ? recipesRepository.getBundleRecipes() : Promise.resolve([]),
      isIncremental ? ingredientsRepository.getBundleIngredients() : Promise.resolve([]),
    ]);

    const totalRecipes = isIncremental ? allRecipes.length : recipes.length;
    const totalIngredients = isIncremental ? allIngredients.length : ingredients.length;

    return {
      recipes,
      ingredients,
      deletedRecipeIds,
      deletedIngredientIds,
      metadata: {
        serverTime: new Date().toISOString(),
        schemaVersion: CURRENT_SCHEMA_VERSION,
        totalRecipes,
        totalIngredients,
        isIncremental,
      },
    };
  }
}

export const syncService = new SyncService();

