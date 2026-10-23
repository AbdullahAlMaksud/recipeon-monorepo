import type { Context } from 'hono';
import { ratingsService } from '../services/ratings.service';
import { RecipeIdParamSchema } from '../validators/recipes.validator';
import { RatingSubmissionBodySchema } from '../validators/ratings.validator';
import { jsonError, jsonSuccess } from '../utils/response';

export class RatingsController {
  async submitRating(c: Context) {
    const paramParsed = RecipeIdParamSchema.safeParse({ id: c.req.param('id') });
    if (!paramParsed.success) {
      return jsonError(c, 'invalid_recipe_id', 'A valid recipe ID must be provided in the path', 400);
    }

    let rawBody: unknown;
    try {
      rawBody = await c.req.json();
    } catch {
      return jsonError(c, 'invalid_json', 'Request body must be a valid JSON object', 400);
    }

    const bodyParsed = RatingSubmissionBodySchema.safeParse(rawBody);
    if (!bodyParsed.success) {
      const details = bodyParsed.error.issues.map((i) => ({
        field: i.path.join('.'),
        message: i.message,
      }));
      return jsonError(c, 'validation_error', 'Invalid rating payload', 400, details);
    }

    // Support installation ID from header or body
    const headerInstallationId = c.req.header('x-installation-id')?.trim();
    const installationId = (headerInstallationId || bodyParsed.data.installationId || '').trim();

    if (!installationId || installationId.length < 8 || installationId.length > 128) {
      return jsonError(
        c,
        'invalid_installation_id',
        'A valid anonymous installationId (between 8 and 128 characters) is required in the body or "x-installation-id" header',
        400,
      );
    }

    try {
      const result = await ratingsService.submitRating(
        paramParsed.data.id,
        installationId,
        bodyParsed.data.rating,
        {
          nameBn: bodyParsed.data.nameBn,
          sourceType: bodyParsed.data.sourceType,
        },
      );

      if ('error' in result && result.error === 'recipe_not_found') {
        return jsonError(c, 'recipe_not_found', `Recipe "${paramParsed.data.id}" was not found`, 404);
      }

      return jsonSuccess(c, (result as { rating: any }).rating);
    } catch (err) {
      console.error('[RatingsController.submitRating] Unhandled error:', err);
      return jsonError(c, 'internal_error', 'Failed to submit rating', 500);
    }
  }

  async getMyRating(c: Context) {
    const paramParsed = RecipeIdParamSchema.safeParse({ id: c.req.param('id') });
    if (!paramParsed.success) {
      return jsonError(c, 'invalid_recipe_id', 'A valid recipe ID must be provided', 400);
    }

    const headerInstallationId = c.req.header('x-installation-id')?.trim();
    const queryInstallationId = c.req.query('installationId')?.trim();
    const installationId = headerInstallationId || queryInstallationId || '';

    if (!installationId) {
      return jsonError(
        c,
        'missing_installation_id',
        'installationId query param or "x-installation-id" header is required to check existing rating',
        400,
      );
    }

    try {
      const rating = await ratingsService.getMyRating(paramParsed.data.id, installationId);
      return jsonSuccess(c, rating);
    } catch (err) {
      console.error('[RatingsController.getMyRating] Unhandled error:', err);
      return jsonError(c, 'internal_error', 'Failed to fetch rating', 500);
    }
  }

  async getSummary(c: Context) {
    const paramParsed = RecipeIdParamSchema.safeParse({ id: c.req.param('id') });
    if (!paramParsed.success) {
      return jsonError(c, 'invalid_recipe_id', 'A valid recipe ID must be provided', 400);
    }

    const headerInstallationId = c.req.header('x-installation-id')?.trim();
    const queryInstallationId = c.req.query('installationId')?.trim();
    const installationId = headerInstallationId || queryInstallationId || undefined;

    try {
      const summary = await ratingsService.getRatingSummary(paramParsed.data.id, installationId);
      if ('error' in summary && summary.error === 'recipe_not_found') {
        return jsonError(c, 'recipe_not_found', `Recipe "${paramParsed.data.id}" was not found`, 404);
      }
      return jsonSuccess(c, summary);
    } catch (err) {
      console.error('[RatingsController.getSummary] Unhandled error:', err);
      return jsonError(c, 'internal_error', 'Failed to fetch rating summary', 500);
    }
  }
}

export const ratingsController = new RatingsController();

