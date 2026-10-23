import { beforeEach, describe, expect, it } from 'bun:test';
import { ratingsRepository, recipesRepository } from '@/db';
import { setDatabaseInstance } from '@/db/connection';
import { apiClient } from '@/services/api-client';
import { getInstallationId, ratingsService } from '@/services/ratings.service';
import { createTestDatabase } from './test-db';

describe('Recipe Ratings and Persistent Installation ID', () => {
  beforeEach(async () => {
    const db = await createTestDatabase();
    setDatabaseInstance(db);

    // Seed a recipe
    await recipesRepository.upsertRecipe({
      id: 'dimer-jhol',
      slug: 'dimer-jhol',
      nameBn: 'আলু দিয়ে ডিমের ঝোল',
      descriptionBn: 'ডিমের ঝোল রেসিপি',
      cookTimeMin: 30,
      servings: 2,
      difficulty: 'easy',
      sourceType: 'manual',
      isVerified: false,
      averageRating: 4.0,
      ratingCount: 10,
      coverImages: [],
      stepsBn: [],
    });
  });

  it('generates random installationId once and reuses it consistently', async () => {
    const id1 = await getInstallationId();
    expect(id1).toBeDefined();
    expect(typeof id1).toBe('string');
    expect(id1.length).toBeGreaterThanOrEqual(8);

    const id2 = await getInstallationId();
    expect(id2).toBe(id1);
  });

  it('submits rating online and updates server aggregates in SQLite', async () => {
    const originalPut = apiClient.put;
    let putCalledWith: any = null;

    apiClient.put = (async (path: string, body: any, config: any) => {
      putCalledWith = { path, body, headers: config?.headers };
      return {
        data: {
          success: true,
          data: {
            recipeId: 'dimer-jhol',
            installationId: body.installationId,
            rating: 5,
            averageRating: 4.5,
            ratingCount: 11,
            updatedAt: '2026-10-23T14:30:00.000Z',
          },
        },
      };
    }) as any;

    try {
      const res = await ratingsService.rateRecipe('dimer-jhol', 5);
      expect(res.success).toBe(true);
      expect(res.isPendingSync).toBe(false);
      expect(res.averageRating).toBe(4.5);
      expect(res.ratingCount).toBe(11);
      expect(res.myRating).toBe(5);

      expect(putCalledWith.body.rating).toBe(5);
      expect(putCalledWith.headers['x-installation-id']).toBe(putCalledWith.body.installationId);

      // Verify updated aggregates in local recipes table
      const recipe = await recipesRepository.getRecipeById('dimer-jhol');
      expect(recipe?.averageRating).toBe(4.5);
      expect(recipe?.ratingCount).toBe(11);

      // Verify rating stored in local ratings table
      const storedRating = await ratingsRepository.getRating('dimer-jhol', putCalledWith.body.installationId);
      expect(storedRating).not.toBeNull();
      expect(storedRating?.isPendingSync).toBe(false);
      expect(storedRating?.rating).toBe(5);
    } finally {
      apiClient.put = originalPut;
    }
  });

  it('queues rating offline safely when network request fails', async () => {
    const originalPut = apiClient.put;
    apiClient.put = (async () => {
      throw new Error('Network offline');
    }) as any;

    try {
      const res = await ratingsService.rateRecipe('dimer-jhol', 4);
      expect(res.success).toBe(true);
      expect(res.isPendingSync).toBe(true);
      expect(res.myRating).toBe(4);
      expect(res.message).toBeDefined();

      // Check SQLite pending ratings queue
      const pending = await ratingsRepository.getPendingRatings();
      expect(pending.length).toBe(1);
      expect(pending[0].recipeId).toBe('dimer-jhol');
      expect(pending[0].rating).toBe(4);
      expect(pending[0].isPendingSync).toBe(true);
    } finally {
      apiClient.put = originalPut;
    }
  });

  it('syncs queued offline ratings when network is restored', async () => {
    const installationId = await getInstallationId();

    // Store a pending rating
    await ratingsRepository.saveRating({
      recipeId: 'dimer-jhol',
      installationId,
      rating: 5,
      userRating: 5,
      isPendingSync: true,
      updatedAt: new Date().toISOString(),
    });

    const originalPut = apiClient.put;
    apiClient.put = (async () => {
      return {
        data: {
          success: true,
          data: {
            recipeId: 'dimer-jhol',
            installationId,
            rating: 5,
            averageRating: 4.8,
            ratingCount: 15,
            updatedAt: new Date().toISOString(),
          },
        },
      };
    }) as any;

    try {
      const count = await ratingsService.syncPendingRatings();
      expect(count).toBe(1);

      const pendingAfter = await ratingsRepository.getPendingRatings();
      expect(pendingAfter.length).toBe(0);

      const updated = await recipesRepository.getRecipeById('dimer-jhol');
      expect(updated?.averageRating).toBe(4.8);
      expect(updated?.ratingCount).toBe(15);
    } finally {
      apiClient.put = originalPut;
    }
  });
});
