import type { Context } from 'hono';
import { recipesService } from '../services/recipes.service';
import { RecipeIdParamSchema, RecipeListQuerySchema } from '../validators/recipes.validator';
import { jsonError, jsonSuccess } from '../utils/response';

export class RecipesController {
  async list(c: Context) {
    const rawQuery = c.req.query();
    const parsed = RecipeListQuerySchema.safeParse(rawQuery);

    if (!parsed.success) {
      const details = parsed.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return jsonError(c, 'validation_error', 'Invalid query parameters for recipes', 400, details);
    }

    try {
      const { items, pagination } = await recipesService.getRecipes(parsed.data);
      return jsonSuccess(c, items, pagination);
    } catch (err) {
      console.error('[RecipesController.list] Unhandled error:', err);
      return jsonError(c, 'internal_error', 'Failed to retrieve recipes', 500);
    }
  }

  async getById(c: Context) {
    const parsed = RecipeIdParamSchema.safeParse({ id: c.req.param('id') });

    if (!parsed.success) {
      return jsonError(c, 'invalid_recipe_id', 'A valid recipe ID must be provided', 400);
    }

    try {
      const recipe = await recipesService.getRecipeById(parsed.data.id);
      if (!recipe) {
        return jsonError(c, 'recipe_not_found', `Recipe "${parsed.data.id}" was not found`, 404);
      }
      return jsonSuccess(c, recipe);
    } catch (err) {
      console.error('[RecipesController.getById] Unhandled error:', err);
      return jsonError(c, 'internal_error', 'Failed to retrieve recipe details', 500);
    }
  }
}

export const recipesController = new RecipesController();
