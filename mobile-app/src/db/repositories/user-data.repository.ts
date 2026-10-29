import { getDatabase } from '../connection';
import type { IDatabase } from '../types';
import type { SuggestedRecipe } from '@/lib/types';
import { recipesRepository } from './recipes.repository';

export interface UserHistoryItem {
  id: string;
  recipeId: string;
  viewedAt: string;
  actionType: 'view' | 'cook';
  recipe: {
    id: string;
    titleEn?: string;
    titleBn: string;
    timeMin?: number;
    image?: string;
    coverImages?: string[];
    difficulty?: string;
    sourceType?: string;
  };
}

export class UserDataRepository {
  private async getDb(db?: IDatabase): Promise<IDatabase> {
    return db || (await getDatabase());
  }

  // ==========================================
  // SAVED RECIPES (FAVORITES) - LOCAL ONLY
  // ==========================================

  async isRecipeSaved(recipeId: string, db?: IDatabase): Promise<boolean> {
    const targetDb = await this.getDb(db);
    const row = await targetDb.getFirstAsync<{ recipe_id: string }>(
      `SELECT recipe_id FROM saved_recipes WHERE recipe_id = ?;`,
      [recipeId],
    );
    return Boolean(row);
  }

  async getSavedRecipeIds(db?: IDatabase): Promise<string[]> {
    const targetDb = await this.getDb(db);
    const rows = await targetDb.getAllAsync<{ recipe_id: string }>(
      `SELECT recipe_id FROM saved_recipes ORDER BY saved_at DESC;`,
    );
    return rows.map((r) => r.recipe_id);
  }

  async getAllSavedRecipes(db?: IDatabase): Promise<SuggestedRecipe[]> {
    const targetDb = await this.getDb(db);
    const rows = await targetDb.getAllAsync<{
      recipe_id: string;
      saved_at: string;
      notes: string | null;
      snapshot_json: string | null;
    }>(`SELECT recipe_id, saved_at, notes, snapshot_json FROM saved_recipes ORDER BY saved_at DESC;`);

    const result: SuggestedRecipe[] = [];

    for (const row of rows) {
      // 1. Try to fetch fresh recipe from local catalog recipes table
      const local = await recipesRepository.getRecipeById(row.recipe_id, targetDb);
      if (local) {
        result.push({
          _id: local.id,
          id: local.id,
          slug: local.slug,
          source: local.sourceType === 'ai' ? 'ai' : 'catalog',
          sourceType: local.sourceType,
          isVerified: local.isVerified,
          averageRating: local.averageRating,
          ratingCount: local.ratingCount,
          nameBn: local.nameBn,
          nameEn: local.nameEn || '',
          descriptionBn: local.descriptionBn,
          cookTimeMin: local.cookTimeMin,
          servings: local.servings,
          difficulty: local.difficulty,
          image: local.image,
          coverImages: local.coverImages,
          stepsBn: local.stepsBn,
          tipsBn: local.tipsBn,
          nutrition: local.nutrition,
          videoUrl: local.videoUrl || '',
          matchPercent: 100,
          missing: [],
          reasonBn: '',
          ingredients: local.ingredients.map((i) => ({
            itemId: i.ingredientId,
            ingredientSlug: i.ingredientId,
            nameBn: (i as any).nameBn || i.ingredientId,
            nameEn: (i as any).nameEn || i.ingredientId,
            qtyBn: i.qtyBn,
            optional: Boolean(i.optional),
            staple: Boolean(i.staple),
            status: 'have' as const,
          })),
        });
      } else if (row.snapshot_json) {
        // 2. Fall back to snapshot JSON (e.g. AI-generated recipe or offline)
        try {
          const parsed = JSON.parse(row.snapshot_json);
          result.push(parsed);
        } catch {
          // Ignore corrupt snapshot
        }
      }
    }

    return result;
  }

  async saveRecipe(recipe: SuggestedRecipe, db?: IDatabase): Promise<void> {
    const targetDb = await this.getDb(db);
    const id = recipe.id || (recipe as any).slug;
    if (!id) return;

    const snapshot = JSON.stringify(recipe);
    const now = new Date().toISOString();

    await targetDb.runAsync(
      `INSERT OR REPLACE INTO saved_recipes (recipe_id, saved_at, snapshot_json)
       VALUES (?, ?, ?);`,
      [id, now, snapshot],
    );
  }

  async removeSavedRecipe(recipeId: string, db?: IDatabase): Promise<void> {
    const targetDb = await this.getDb(db);
    await targetDb.runAsync(`DELETE FROM saved_recipes WHERE recipe_id = ?;`, [recipeId]);
  }

  async toggleSavedRecipe(recipe: SuggestedRecipe, db?: IDatabase): Promise<boolean> {
    const id = recipe.id || (recipe as any).slug;
    if (!id) return false;

    const isSaved = await this.isRecipeSaved(id, db);
    if (isSaved) {
      await this.removeSavedRecipe(id, db);
      return false;
    } else {
      await this.saveRecipe(recipe, db);
      return true;
    }
  }

  // ==========================================
  // RECIPE HISTORY (VIEW / COOK) - LOCAL ONLY
  // ==========================================

  async getHistory(limit = 50, db?: IDatabase): Promise<UserHistoryItem[]> {
    const targetDb = await this.getDb(db);
    const rows = await targetDb.getAllAsync<{
      id: string;
      recipe_id: string;
      viewed_at: string;
      action_type: string;
      snapshot_json: string | null;
    }>(
      `SELECT id, recipe_id, viewed_at, action_type, snapshot_json
       FROM recipe_history
       ORDER BY viewed_at DESC
       LIMIT ?;`,
      [limit],
    );

    const history: UserHistoryItem[] = [];

    for (const row of rows) {
      const local = await recipesRepository.getRecipeById(row.recipe_id, targetDb);
      let recipeMeta: any = null;

      if (local) {
        recipeMeta = {
          id: local.id,
          titleBn: local.nameBn,
          titleEn: local.nameEn,
          timeMin: local.cookTimeMin,
          image: local.image,
          coverImages: local.coverImages,
          difficulty: local.difficulty,
          sourceType: local.sourceType,
        };
      } else if (row.snapshot_json) {
        try {
          const parsed = JSON.parse(row.snapshot_json);
          recipeMeta = {
            id: parsed.id || row.recipe_id,
            titleBn: parsed.titleBn || parsed.nameBn || '',
            titleEn: parsed.titleEn || parsed.nameEn || '',
            timeMin: parsed.timeMin || parsed.cookTimeMin || 30,
            image: parsed.image,
            coverImages: parsed.coverImages,
            difficulty: parsed.difficulty,
            sourceType: parsed.sourceType,
          };
        } catch {
          // ignore
        }
      }

      if (recipeMeta) {
        history.push({
          id: row.id,
          recipeId: row.recipe_id,
          viewedAt: row.viewed_at,
          actionType: (row.action_type === 'cook' ? 'cook' : 'view') as 'view' | 'cook',
          recipe: recipeMeta,
        });
      }
    }

    return history;
  }

  async recordHistory(
    recipe: any,
    actionType: 'view' | 'cook' = 'view',
    db?: IDatabase,
  ): Promise<void> {
    const targetDb = await this.getDb(db);
    const recipeId = recipe.id || recipe.slug || (recipe as any)._id;
    if (!recipeId) return;

    const snapshot = JSON.stringify({
      id: recipeId,
      titleBn: recipe.titleBn || recipe.nameBn,
      titleEn: recipe.titleEn || recipe.nameEn,
      timeMin: recipe.timeMin || recipe.cookTimeMin,
      image: recipe.image,
      coverImages: recipe.coverImages,
      difficulty: recipe.difficulty,
      sourceType: recipe.sourceType,
    });

    const now = new Date().toISOString();
    const id = `${recipeId}-${actionType}`;

    // Insert or update existing history record so the latest activity moves to the top
    await targetDb.runAsync(
      `INSERT OR REPLACE INTO recipe_history (id, recipe_id, viewed_at, action_type, snapshot_json)
       VALUES (?, ?, ?, ?, ?);`,
      [id, recipeId, now, actionType, snapshot],
    );
  }

  async clearHistory(db?: IDatabase): Promise<void> {
    const targetDb = await this.getDb(db);
    await targetDb.runAsync(`DELETE FROM recipe_history;`);
  }

  async deleteHistoryItem(id: string, db?: IDatabase): Promise<void> {
    const targetDb = await this.getDb(db);
    await targetDb.runAsync(`DELETE FROM recipe_history WHERE id = ?;`, [id]);
  }
}

export const userDataRepository = new UserDataRepository();
