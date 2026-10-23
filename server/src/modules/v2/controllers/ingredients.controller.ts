import type { Context } from 'hono';
import { ingredientsService } from '../services/ingredients.service';
import { IngredientIdParamSchema, IngredientListQuerySchema } from '../validators/ingredients.validator';
import { jsonError, jsonSuccess } from '../utils/response';

export class IngredientsController {
  async list(c: Context) {
    const rawQuery = c.req.query();
    const parsed = IngredientListQuerySchema.safeParse(rawQuery);

    if (!parsed.success) {
      const details = parsed.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return jsonError(c, 'validation_error', 'Invalid query parameters for ingredients', 400, details);
    }

    try {
      const { items, pagination } = await ingredientsService.getIngredients(parsed.data);
      return jsonSuccess(c, items, pagination);
    } catch (err) {
      console.error('[IngredientsController.list] Unhandled error:', err);
      return jsonError(c, 'internal_error', 'Failed to retrieve ingredients', 500);
    }
  }

  async getById(c: Context) {
    const parsed = IngredientIdParamSchema.safeParse({ id: c.req.param('id') });

    if (!parsed.success) {
      return jsonError(c, 'invalid_ingredient_id', 'A valid ingredient ID must be provided', 400);
    }

    try {
      const result = await ingredientsService.getIngredientById(parsed.data.id);
      if (!result) {
        return jsonError(c, 'ingredient_not_found', `Ingredient "${parsed.data.id}" was not found`, 404);
      }
      return jsonSuccess(c, result);
    } catch (err) {
      console.error('[IngredientsController.getById] Unhandled error:', err);
      return jsonError(c, 'internal_error', 'Failed to retrieve ingredient details', 500);
    }
  }
}

export const ingredientsController = new IngredientsController();
