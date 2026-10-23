import { getDatabase } from '../connection';
import type { LocalRecipe, LocalRecipeIngredient } from '../models';
import type { IDatabase } from '../types';

export interface RecipeQueryOptions {
  search?: string;
  sourceType?: 'manual' | 'ai' | 'all';
  isVerified?: 'true' | 'false' | 'all';
  sortBy?: 'name' | 'time' | 'rating' | 'createdAt' | 'difficulty';
  order?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

export interface MatchedRecipeResult {
  recipe: LocalRecipe;
  ingredients: LocalRecipeIngredient[];
  matchPercent: number;
  haveIds: string[];
  missingIds: string[];
}

export class RecipesRepository {
  private async getDb(db?: IDatabase): Promise<IDatabase> {
    return db || (await getDatabase());
  }

  private mapRow(row: any): LocalRecipe {
    return {
      id: row.id,
      slug: row.slug,
      nameBn: row.name_bn,
      nameEn: row.name_en || undefined,
      descriptionBn: row.description_bn || '',
      cookTimeMin: Number(row.cook_time_min) || 30,
      servings: Number(row.servings) || 2,
      difficulty: row.difficulty || 'medium',
      sourceType: row.source_type === 'ai' ? 'ai' : 'manual',
      isVerified: row.is_verified === 1,
      averageRating: Number(row.average_rating) || 0,
      ratingCount: Number(row.rating_count) || 0,
      image: row.image || undefined,
      coverImages: row.cover_images ? JSON.parse(row.cover_images) : [],
      stepsBn: row.steps_bn ? JSON.parse(row.steps_bn) : [],
      tipsBn: row.tips_bn || undefined,
      videoUrl: row.video_url || undefined,
      nutrition: row.nutrition ? JSON.parse(row.nutrition) : undefined,
      createdAt: row.created_at || undefined,
      updatedAt: row.updated_at || undefined,
      deletedAt: row.deleted_at || null,
    };
  }

  async upsertRecipe(
    item: LocalRecipe,
    ingredients?: LocalRecipeIngredient[],
    dbParam?: IDatabase,
  ): Promise<void> {
    const db = await this.getDb(dbParam);

    await db.runAsync(
      `INSERT INTO recipes (
        id, slug, name_bn, name_en, description_bn, cook_time_min, servings, difficulty,
        source_type, is_verified, average_rating, rating_count, image, cover_images,
        steps_bn, tips_bn, video_url, nutrition, created_at, updated_at, deleted_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        slug = excluded.slug,
        name_bn = excluded.name_bn,
        name_en = excluded.name_en,
        description_bn = excluded.description_bn,
        cook_time_min = excluded.cook_time_min,
        servings = excluded.servings,
        difficulty = excluded.difficulty,
        source_type = excluded.source_type,
        is_verified = excluded.is_verified,
        average_rating = excluded.average_rating,
        rating_count = excluded.rating_count,
        image = COALESCE(excluded.image, recipes.image),
        cover_images = excluded.cover_images,
        steps_bn = excluded.steps_bn,
        tips_bn = excluded.tips_bn,
        video_url = excluded.video_url,
        nutrition = excluded.nutrition,
        updated_at = excluded.updated_at,
        deleted_at = excluded.deleted_at;`,
      [
        item.id,
        item.slug,
        item.nameBn,
        item.nameEn || null,
        item.descriptionBn || '',
        item.cookTimeMin || 30,
        item.servings || 2,
        item.difficulty || 'medium',
        item.sourceType || 'manual',
        item.isVerified ? 1 : 0,
        item.averageRating || 0,
        item.ratingCount || 0,
        item.image || null,
        JSON.stringify(item.coverImages || []),
        JSON.stringify(item.stepsBn || []),
        item.tipsBn || null,
        item.videoUrl || null,
        item.nutrition ? JSON.stringify(item.nutrition) : null,
        item.createdAt || new Date().toISOString(),
        item.updatedAt || new Date().toISOString(),
        item.deletedAt || null,
      ],
    );

    if (ingredients && ingredients.length > 0) {
      await db.runAsync(`DELETE FROM recipe_ingredients WHERE recipe_id = ?;`, [item.id]);
      for (const ing of ingredients) {
        await db.runAsync(
          `INSERT INTO recipe_ingredients (recipe_id, ingredient_id, qty_bn, optional, staple)
           VALUES (?, ?, ?, ?, ?)
           ON CONFLICT(recipe_id, ingredient_id) DO UPDATE SET
             qty_bn = excluded.qty_bn,
             optional = excluded.optional,
             staple = excluded.staple;`,
          [
            item.id,
            ing.ingredientId,
            ing.qtyBn || '',
            ing.optional ? 1 : 0,
            ing.staple ? 1 : 0,
          ],
        );
      }
    }
  }

  async batchUpsertRecipes(
    items: { recipe: LocalRecipe; ingredients?: LocalRecipeIngredient[] }[],
    dbParam?: IDatabase,
  ): Promise<void> {
    if (items.length === 0) return;
    const db = await this.getDb(dbParam);

    await db.withTransactionAsync(async () => {
      // 1. Upsert recipe records
      for (const item of items) {
        await this.upsertRecipe(item.recipe, undefined, db);
      }

      // 2. Batch insert recipe_ingredients relations
      const allRelations: LocalRecipeIngredient[] = [];
      const recipeIds: string[] = [];
      for (const item of items) {
        recipeIds.push(item.recipe.id);
        if (item.ingredients && item.ingredients.length > 0) {
          allRelations.push(...item.ingredients);
        }
      }

      // Delete existing relations for updated recipes
      const ID_CHUNK = 50;
      for (let i = 0; i < recipeIds.length; i += ID_CHUNK) {
        const idBatch = recipeIds.slice(i, i + ID_CHUNK);
        const placeholders = idBatch.map(() => '?').join(',');
        await db.runAsync(`DELETE FROM recipe_ingredients WHERE recipe_id IN (${placeholders});`, idBatch);
      }

      // Bulk insert all relations
      const REL_CHUNK = 50;
      for (let i = 0; i < allRelations.length; i += REL_CHUNK) {
        const relBatch = allRelations.slice(i, i + REL_CHUNK);
        const placeholders = relBatch.map(() => '(?, ?, ?, ?, ?)').join(', ');
        const params: any[] = [];
        for (const rel of relBatch) {
          params.push(
            rel.recipeId,
            rel.ingredientId,
            rel.qtyBn || '',
            rel.optional ? 1 : 0,
            rel.staple ? 1 : 0,
          );
        }
        await db.runAsync(
          `INSERT INTO recipe_ingredients (recipe_id, ingredient_id, qty_bn, optional, staple)
           VALUES ${placeholders}
           ON CONFLICT(recipe_id, ingredient_id) DO UPDATE SET
             qty_bn = excluded.qty_bn,
             optional = excluded.optional,
             staple = excluded.staple;`,
          params,
        );
      }
    });
  }

  async getRecipeById(
    idOrSlug: string,
    dbParam?: IDatabase,
  ): Promise<(LocalRecipe & { ingredients: LocalRecipeIngredient[] }) | null> {
    const db = await this.getDb(dbParam);
    const row = await db.getFirstAsync(
      `SELECT * FROM recipes
       WHERE (id = ? OR slug = ?) AND deleted_at IS NULL
       LIMIT 1;`,
      [idOrSlug, idOrSlug],
    );

    if (!row) return null;
    const recipe = this.mapRow(row);

    const ingredientRows = await db.getAllAsync<{
      recipe_id: string;
      ingredient_id: string;
      qty_bn: string;
      optional: number;
      staple: number;
    }>(
      `SELECT * FROM recipe_ingredients WHERE recipe_id = ?;`,
      [recipe.id],
    );

    const ingredients: LocalRecipeIngredient[] = ingredientRows.map((r) => ({
      recipeId: r.recipe_id,
      ingredientId: r.ingredient_id,
      qtyBn: r.qty_bn,
      optional: r.optional === 1,
      staple: r.staple === 1,
    }));

    return { ...recipe, ingredients };
  }

  async listRecipes(options?: RecipeQueryOptions, dbParam?: IDatabase): Promise<LocalRecipe[]> {
    const db = await this.getDb(dbParam);
    const conditions: string[] = ['deleted_at IS NULL'];
    const params: any[] = [];

    if (options?.sourceType && options.sourceType !== 'all') {
      conditions.push('source_type = ?');
      params.push(options.sourceType);
    }

    if (options?.isVerified && options.isVerified !== 'all') {
      conditions.push('is_verified = ?');
      params.push(options.isVerified === 'true' ? 1 : 0);
    }

    if (options?.search && options.search.trim()) {
      const term = `%${options.search.trim().toLowerCase()}%`;
      conditions.push('(LOWER(name_en) LIKE ? OR name_bn LIKE ? OR slug LIKE ?)');
      params.push(term, term, term);
    }

    let sortCol = 'name_bn';
    if (options?.sortBy === 'rating') sortCol = 'average_rating';
    else if (options?.sortBy === 'time') sortCol = 'cook_time_min';
    else if (options?.sortBy === 'createdAt') sortCol = 'created_at';
    else if (options?.sortBy === 'difficulty') sortCol = 'difficulty';

    const sortOrder = options?.order === 'desc' ? 'DESC' : 'ASC';
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const limitClause = options?.limit ? `LIMIT ${options.limit} OFFSET ${options.offset || 0}` : '';

    const sql = `SELECT * FROM recipes ${whereClause} ORDER BY ${sortCol} ${sortOrder} ${limitClause};`;
    const rows = await db.getAllAsync(sql, params);
    return rows.map((r) => this.mapRow(r));
  }

  /**
   * Offline relational matching of recipes based on selected ingredients.
   * Matches recipes locally using SQLite recipe_ingredients table without network calls.
   * Default minPercent = 0 returns all matching recipes ranked by match percentage and missing items.
   */
  async filterByIngredients(
    selectedIngredientIds: string[],
    minPercent = 0,
    dbParam?: IDatabase,
  ): Promise<MatchedRecipeResult[]> {
    if (selectedIngredientIds.length === 0) return [];
    const db = await this.getDb(dbParam);
    const selectedNormalized = selectedIngredientIds
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (selectedNormalized.length === 0) return [];

    const selectedSet = new Set(selectedNormalized);

    // 1. Find all candidate recipe IDs that use at least one of the selected ingredients
    const placeholders = selectedNormalized.map(() => '?').join(',');
    const candidateRows = await db.getAllAsync<{ recipe_id: string }>(
      `SELECT DISTINCT recipe_id
       FROM recipe_ingredients
       WHERE LOWER(ingredient_id) IN (${placeholders});`,
      selectedNormalized,
    );

    if (candidateRows.length === 0) return [];
    const candidateIds = candidateRows.map((r) => r.recipe_id);

    // 2. Load candidate recipes and their relations
    const recipePlaceholders = candidateIds.map(() => '?').join(',');
    const recipeRows = await db.getAllAsync(
      `SELECT * FROM recipes
       WHERE id IN (${recipePlaceholders}) AND deleted_at IS NULL;`,
      candidateIds,
    );

    const relRows = await db.getAllAsync<{
      recipe_id: string;
      ingredient_id: string;
      qty_bn: string;
      optional: number;
      staple: number;
    }>(
      `SELECT * FROM recipe_ingredients
       WHERE recipe_id IN (${recipePlaceholders});`,
      candidateIds,
    );

    // Group relations by recipe_id
    const relsByRecipe = new Map<string, LocalRecipeIngredient[]>();
    for (const r of relRows) {
      if (!relsByRecipe.has(r.recipe_id)) {
        relsByRecipe.set(r.recipe_id, []);
      }
      relsByRecipe.get(r.recipe_id)!.push({
        recipeId: r.recipe_id,
        ingredientId: r.ingredient_id,
        qtyBn: r.qty_bn,
        optional: r.optional === 1,
        staple: r.staple === 1,
      });
    }

    const results: MatchedRecipeResult[] = [];

    for (const row of recipeRows) {
      const recipe = this.mapRow(row);
      const ingredients = relsByRecipe.get(recipe.id) || [];
      if (ingredients.length === 0) continue;

      // Ingredients the user has that this recipe uses (case-insensitive)
      const haveIds = ingredients
        .filter((i) => selectedSet.has(i.ingredientId.toLowerCase()))
        .map((i) => i.ingredientId);

      // Must have matched at least one ingredient
      if (haveIds.length === 0) continue;

      // Key ingredients: non-staple, non-optional ingredients needed by the recipe
      const keyIngs = ingredients.filter((i) => !i.optional && !i.staple);

      // Missing key ingredients (excluding optional and staple ingredients)
      const missingIds = ingredients
        .filter((i) => !i.optional && !i.staple && !selectedSet.has(i.ingredientId.toLowerCase()))
        .map((i) => i.ingredientId);

      // Calculate match percentage
      let matchPercent = 0;
      if (keyIngs.length > 0) {
        const haveKeyCount = keyIngs.filter((i) =>
          selectedSet.has(i.ingredientId.toLowerCase()),
        ).length;
        const missingKeyCount = keyIngs.length - haveKeyCount;

        if (missingKeyCount === 0) {
          // User has all key ingredients -> 100% ready!
          matchPercent = 100;
        } else {
          matchPercent = Math.round((100 * haveKeyCount) / keyIngs.length);
          // If only staples matched (haveKeyCount === 0), assign a small base match
          if (matchPercent === 0 && haveIds.length > 0) {
            matchPercent = Math.max(15, Math.round((100 * haveIds.length) / ingredients.length));
          }
        }
      } else {
        // If all ingredients are staples (e.g. plain rice), match based on all non-optional ingredients
        const nonOptional = ingredients.filter((i) => !i.optional);
        const totalBase = nonOptional.length > 0 ? nonOptional.length : ingredients.length;
        matchPercent = Math.round((100 * haveIds.length) / totalBase);
      }

      matchPercent = Math.max(10, Math.min(100, matchPercent));

      if (matchPercent < minPercent) continue;

      results.push({
        recipe,
        ingredients,
        matchPercent,
        haveIds,
        missingIds,
      });
    }

    // Sort by matchPercent desc, then haveIds length desc, then missingIds length asc, then rating desc, then nameBn
    return results.sort(
      (a, b) =>
        b.matchPercent - a.matchPercent ||
        b.haveIds.length - a.haveIds.length ||
        a.missingIds.length - b.missingIds.length ||
        b.recipe.averageRating - a.recipe.averageRating ||
        a.recipe.nameBn.localeCompare(b.recipe.nameBn),
    );
  }

  async updateRatingAggregate(
    recipeId: string,
    averageRating: number,
    ratingCount: number,
    dbParam?: IDatabase,
  ): Promise<void> {
    const db = await this.getDb(dbParam);
    await db.runAsync(
      `UPDATE recipes
       SET average_rating = ?,
           rating_count = ?,
           updated_at = ?
       WHERE id = ? OR slug = ?;`,
      [averageRating, ratingCount, new Date().toISOString(), recipeId, recipeId],
    );
  }

  async deleteRecipe(idOrSlug: string, dbParam?: IDatabase): Promise<void> {
    const db = await this.getDb(dbParam);
    await db.runAsync(
      `UPDATE recipes
       SET deleted_at = ?
       WHERE id = ? OR slug = ?;`,
      [new Date().toISOString(), idOrSlug, idOrSlug],
    );
    await db.runAsync(
      `DELETE FROM recipe_ingredients
       WHERE recipe_id = ? OR recipe_id IN (SELECT id FROM recipes WHERE slug = ?);`,
      [idOrSlug, idOrSlug],
    );
  }

  async countRecipes(dbParam?: IDatabase): Promise<number> {
    const db = await this.getDb(dbParam);
    const row = await db.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) as count FROM recipes WHERE deleted_at IS NULL;`,
    );
    return row?.count || 0;
  }

  async clearRecipes(dbParam?: IDatabase): Promise<void> {
    const db = await this.getDb(dbParam);
    await db.runAsync(`DELETE FROM recipe_ingredients;`);
    await db.runAsync(`DELETE FROM recipes;`);
  }
}

export const recipesRepository = new RecipesRepository();
