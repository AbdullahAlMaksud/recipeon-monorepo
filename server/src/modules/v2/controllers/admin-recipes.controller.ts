import type { Context } from 'hono';
import { verificationService } from '../services/verification.service';
import { RecipeIdParamSchema } from '../validators/recipes.validator';
import { VerificationBodySchema } from '../validators/verification.validator';
import { jsonError, jsonSuccess } from '../utils/response';

export class AdminRecipesController {
  async setVerification(c: Context) {
    const paramParsed = RecipeIdParamSchema.safeParse({ id: c.req.param('id') });
    if (!paramParsed.success) {
      return jsonError(c, 'invalid_recipe_id', 'A valid recipe ID must be provided', 400);
    }

    let rawBody: unknown;
    try {
      rawBody = await c.req.json();
    } catch {
      return jsonError(c, 'invalid_json', 'Request body must be a valid JSON object', 400);
    }

    const bodyParsed = VerificationBodySchema.safeParse(rawBody);
    if (!bodyParsed.success) {
      const details = bodyParsed.error.issues.map((i) => ({
        field: i.path.join('.'),
        message: i.message,
      }));
      return jsonError(c, 'validation_error', 'Invalid verification payload', 400, details);
    }

    try {
      const result = await verificationService.setRecipeVerification(
        paramParsed.data.id,
        bodyParsed.data.isVerified,
      );

      if ('error' in result && result.error === 'recipe_not_found') {
        return jsonError(c, 'recipe_not_found', `Recipe "${paramParsed.data.id}" was not found`, 404);
      }

      const recipe = (result as { recipe: any }).recipe;
      return jsonSuccess(c, {
        id: recipe.id,
        slug: recipe.slug,
        isVerified: recipe.isVerified,
        updatedAt: recipe.updatedAt,
      });
    } catch (err) {
      console.error('[AdminRecipesController.setVerification] Unhandled error:', err);
      return jsonError(c, 'internal_error', 'Failed to update recipe verification', 500);
    }
  }
}

export const adminRecipesController = new AdminRecipesController();
