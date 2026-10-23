import { recipesRepository } from '../repositories/recipes.repository';
import { ratingsRepository } from '../repositories/ratings.repository';
import { syncRepository } from '../repositories/sync.repository';
import type { V2Rating, V2RatingSummary } from '../types';

export interface RatingResult {
  recipeId: string;
  installationId: string;
  rating: number;
  averageRating: number;
  ratingCount: number;
  updatedAt: string;
}

export class RatingsService {
  async submitRating(
    recipeIdOrSlug: string,
    installationId: string,
    rating: number,
    metadata?: { nameBn?: string; sourceType?: string },
  ): Promise<{ rating: RatingResult } | { error: 'recipe_not_found' }> {
    let recipe = await recipesRepository.findById(recipeIdOrSlug);
    if (!recipe) {
      if (
        recipeIdOrSlug.startsWith('ai-') ||
        metadata?.sourceType === 'ai' ||
        Boolean(metadata?.nameBn)
      ) {
        recipe = await recipesRepository.ensureRecipe(
          recipeIdOrSlug,
          metadata?.nameBn,
          metadata?.sourceType || 'ai',
        );
      }
    }
    if (!recipe) {
      return { error: 'recipe_not_found' };
    }

    // 1. Upsert rating record for (recipeId, installationId)
    const savedRating = await ratingsRepository.upsertRating(recipe.id, installationId, rating);

    // 2. Safely recalculate aggregate averages on the server
    const { averageRating, ratingCount } = await ratingsRepository.calculateAggregates(recipe.id);

    // 3. Update the recipe document with new aggregates
    const updatedRecipe = await recipesRepository.updateRatingAggregate(
      recipe.id,
      averageRating,
      ratingCount,
    );

    // 4. Record change in sync_changes so offline clients receive updated rating aggregates
    await syncRepository.recordChange('recipe', recipe.id, 'update', {
      averageRating,
      ratingCount,
      updatedAt: updatedRecipe?.updatedAt || new Date().toISOString(),
    });

    return {
      rating: {
        recipeId: recipe.id,
        installationId: savedRating.installationId,
        rating: savedRating.rating,
        averageRating,
        ratingCount,
        updatedAt: savedRating.updatedAt instanceof Date ? savedRating.updatedAt.toISOString() : String(savedRating.updatedAt),
      },
    };
  }

  async getMyRating(
    recipeIdOrSlug: string,
    installationId: string,
  ): Promise<V2Rating | null> {
    const recipe = await recipesRepository.findById(recipeIdOrSlug);
    if (!recipe) return null;
    return ratingsRepository.findByRecipeAndInstallation(recipe.id, installationId);
  }

  async getRatingSummary(
    recipeIdOrSlug: string,
    installationId?: string,
  ): Promise<V2RatingSummary | { error: 'recipe_not_found' }> {
    const recipe = await recipesRepository.findById(recipeIdOrSlug);
    if (!recipe) {
      if (recipeIdOrSlug.startsWith('ai-')) {
        return {
          recipeId: recipeIdOrSlug,
          averageRating: 0,
          ratingCount: 0,
          myRating: null,
          userRating: null,
          updatedAt: new Date().toISOString(),
        };
      }
      return { error: 'recipe_not_found' };
    }

    const { averageRating, ratingCount } = await ratingsRepository.calculateAggregates(recipe.id);

    let myRating: number | null = null;
    let updatedAt: string | undefined = recipe.updatedAt;

    if (installationId) {
      const userRatingDoc = await ratingsRepository.findByRecipeAndInstallation(recipe.id, installationId);
      if (userRatingDoc) {
        myRating = userRatingDoc.rating;
        updatedAt = userRatingDoc.updatedAt instanceof Date ? userRatingDoc.updatedAt.toISOString() : String(userRatingDoc.updatedAt);
      }
    }

    return {
      recipeId: recipe.id,
      averageRating,
      ratingCount,
      myRating,
      userRating: myRating,
      updatedAt,
    };
  }
}

export const ratingsService = new RatingsService();

