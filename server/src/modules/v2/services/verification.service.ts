import { recipesRepository } from '../repositories/recipes.repository';
import { syncRepository } from '../repositories/sync.repository';
import type { V2Recipe } from '../types';

export class VerificationService {
  async setRecipeVerification(
    idOrSlug: string,
    isVerified: boolean,
  ): Promise<{ recipe: V2Recipe } | { error: 'recipe_not_found' }> {
    const existing = await recipesRepository.findById(idOrSlug);
    if (!existing) {
      return { error: 'recipe_not_found' };
    }

    const updated = await recipesRepository.updateVerification(existing.id, isVerified);
    if (!updated) {
      return { error: 'recipe_not_found' };
    }

    // Record mutation in change log for incremental synchronization
    await syncRepository.recordChange('recipe', updated.id, 'update', {
      isVerified: updated.isVerified,
      updatedAt: updated.updatedAt,
    });

    return { recipe: updated };
  }
}

export const verificationService = new VerificationService();
