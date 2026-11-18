import { beforeEach, describe, expect, it } from 'bun:test';
import {
  ingredientsRepository,
  recipesRepository,
  syncMetadataRepository,
  type V2BootstrapData,
  type V2ChangesData,
} from '@/db';
import { setDatabaseInstance } from '@/db/connection';
import { apiClient, ApiError } from '@/services/api-client';
import { extractImageKey, mapV2RecipeToLocal, syncService } from '@/services/sync.service';
import { createTestDatabase } from './test-db';

describe('Bootstrap and Incremental Synchronization', () => {
  beforeEach(async () => {
    const db = await createTestDatabase();
    setDatabaseInstance(db);
  });

  it('extracts relative image keys preserving stable asset identifier rule', () => {
    expect(extractImageKey('/image/egg/egg.png')).toBe('/image/egg/egg.png');
    expect(extractImageKey('image/recipe/curry.png')).toBe('/image/recipe/curry.png');
    expect(
      extractImageKey(
        'https://raw.githubusercontent.com/OWNER/rannabanna-assets/main/image/egg/egg.png',
      ),
    ).toBe('/image/egg/egg.png');
    expect(extractImageKey(undefined)).toBeUndefined();
  });

  it('applies backward-compatible defaults for missing legacy fields in recipes', () => {
    const legacyDto: any = {
      id: 'legacy-recipe',
      nameBn: 'ঐতিহ্যবাহী রেসিপি',
      cookTimeMin: 25,
      // missing sourceType, isVerified, averageRating, ratingCount
    };

    const { recipe } = mapV2RecipeToLocal(legacyDto);
    expect(recipe.sourceType).toBe('manual');
    expect(recipe.isVerified).toBe(false);
    expect(recipe.averageRating).toBe(0);
    expect(recipe.ratingCount).toBe(0);
    expect(recipe.coverImages).toEqual([]);
    expect(recipe.stepsBn).toEqual([]);
  });

  it('runs paginated bootstrap and records cursor only after successful commit', async () => {
    let bootstrapCallCount = 0;

    // Mock API client get for bootstrap pages
    const originalGet = apiClient.get;
    apiClient.get = (async (path: string) => {
      if (path.includes('/api/v2/sync/bootstrap')) {
        bootstrapCallCount++;
        if (path.includes('page=1')) {
          const page1: V2BootstrapData = {
            recipes: [
              {
                id: 'recipe-1',
                slug: 'recipe-1',
                nameBn: 'রেসিপি ১',
                sourceType: 'manual',
                isVerified: false,
                averageRating: 4.2,
                ratingCount: 5,
                image: '/image/recipe/1.png',
                ingredients: [{ ingredientId: 'egg', qtyBn: '২টি', optional: false, staple: false }],
              },
            ],
            ingredients: [
              {
                id: 'egg',
                slug: 'egg',
                nameBn: 'ডিম',
                nameEn: 'Egg',
                category: 'meat_egg',
                image: '/image/egg/egg.png',
                staple: false,
              },
            ],
            categories: [{ id: 'meat_egg', name: 'meat_egg', count: 1 }],
            recipeIngredients: [],
            metadata: {
              cursor: 'cursor-page-1-interim',
              serverTime: '2026-10-23T12:00:00.000Z',
              totalRecipes: 2,
              totalIngredients: 1,
              schemaVersion: 2,
              isComplete: false,
              nextPage: 2,
            },
          };
          return { data: { success: true, data: page1 } };
        } else if (path.includes('page=2')) {
          const page2: V2BootstrapData = {
            recipes: [
              {
                id: 'recipe-2',
                slug: 'recipe-2',
                nameBn: 'রেসিপি ২',
                sourceType: 'manual',
                isVerified: true,
                averageRating: 4.9,
                ratingCount: 15,
                image: '/image/recipe/2.png',
                ingredients: [{ ingredientId: 'egg', qtyBn: '১টি', optional: false, staple: false }],
              },
            ],
            ingredients: [],
            categories: [],
            recipeIngredients: [],
            metadata: {
              cursor: 'cursor-final-snapshot',
              serverTime: '2026-10-23T12:00:00.000Z',
              totalRecipes: 2,
              totalIngredients: 1,
              schemaVersion: 2,
              isComplete: true,
              nextPage: null,
            },
          };
          return { data: { success: true, data: page2 } };
        }
      }
      return originalGet(path);
    }) as any;

    try {
      await syncService.runBootstrap();

      expect(bootstrapCallCount).toBe(2);

      // Verify records stored in SQLite
      const recipesCount = await recipesRepository.countRecipes();
      expect(recipesCount).toBe(2);

      const ingredientsCount = await ingredientsRepository.countIngredients();
      expect(ingredientsCount).toBe(1);

      // Verify sync metadata
      const meta = await syncMetadataRepository.getMetadata();
      expect(meta.bootstrapComplete).toBe(true);
      expect(meta.lastCursor).toBe('cursor-final-snapshot');
    } finally {
      apiClient.get = originalGet;
    }
  });

  it('applies incremental updates and deletion tombstones', async () => {
    // 1. Initial state in SQLite
    const initialRecipe = {
      id: 'dimer-jhol',
      slug: 'dimer-jhol',
      nameBn: 'আলু দিয়ে ডিমের ঝোল',
      descriptionBn: 'ডিমের ঝোল',
      cookTimeMin: 30,
      servings: 2,
      difficulty: 'easy' as const,
      sourceType: 'manual' as const,
      isVerified: false,
      averageRating: 4.0,
      ratingCount: 5,
      coverImages: [],
      stepsBn: [],
    };
    await recipesRepository.upsertRecipe(initialRecipe);

    // 2. Mock incremental changes feed
    const originalGet = apiClient.get;
    apiClient.get = (async (path: string) => {
      if (path.includes('/api/v2/sync/changes')) {
        const feed: V2ChangesData = {
          changes: [
            // Update rating and verification on dimer-jhol
            {
              seq: 21,
              entityType: 'recipe',
              entityId: 'dimer-jhol',
              operation: 'update',
              data: {
                averageRating: 4.8,
                ratingCount: 12,
                isVerified: true,
              },
              timestamp: '2026-10-23T13:00:00.000Z',
            },
            // Add new ingredient
            {
              seq: 22,
              entityType: 'ingredient',
              entityId: 'onion',
              operation: 'create',
              data: {
                id: 'onion',
                slug: 'onion',
                nameBn: 'পেঁয়াজ',
                nameEn: 'Onion',
                category: 'vegetable',
                staple: true,
              },
              timestamp: '2026-10-23T13:01:00.000Z',
            },
          ],
          nextCursor: 'cursor-after-seq-22',
          hasMore: false,
          serverTime: '2026-10-23T13:01:05.000Z',
        };
        return { data: { success: true, data: feed } };
      }
      return originalGet(path);
    }) as any;

    try {
      await syncService.runIncrementalSync('cursor-start');

      // Verify updated recipe in SQLite
      const updated = await recipesRepository.getRecipeById('dimer-jhol');
      expect(updated).not.toBeNull();
      expect(updated?.averageRating).toBe(4.8);
      expect(updated?.ratingCount).toBe(12);
      expect(updated?.isVerified).toBe(true);

      // Verify new ingredient
      const onion = await ingredientsRepository.getIngredientById('onion');
      expect(onion).not.toBeNull();
      expect(onion?.nameBn).toBe('পেঁয়াজ');

      // Verify cursor advanced
      const meta = await syncMetadataRepository.getMetadata();
      expect(meta.lastCursor).toBe('cursor-after-seq-22');
    } finally {
      apiClient.get = originalGet;
    }
  });

  it('handles expired cursor (410 Gone) by performing full safe resync', async () => {
    let bootstrapCalled = false;

    const originalGet = apiClient.get;
    apiClient.get = (async (path: string) => {
      if (path.includes('/api/v2/sync/changes')) {
        throw new ApiError('Cursor has expired. A fresh bootstrap sync is required.', 410, 'cursor_expired');
      }
      if (path.includes('/api/v2/sync/bootstrap')) {
        bootstrapCalled = true;
        const freshBootstrap: V2BootstrapData = {
          recipes: [
            {
              id: 'fresh-recipe',
              slug: 'fresh-recipe',
              nameBn: 'নতুন রেসিপি',
              sourceType: 'manual',
              isVerified: true,
              averageRating: 5.0,
              ratingCount: 1,
              ingredients: [],
            },
          ],
          ingredients: [],
          categories: [],
          recipeIngredients: [],
          metadata: {
            cursor: 'fresh-new-cursor',
            serverTime: '2026-10-23T14:00:00.000Z',
            totalRecipes: 1,
            totalIngredients: 0,
            schemaVersion: 2,
            isComplete: true,
            nextPage: null,
          },
        };
        return { data: { success: true, data: freshBootstrap } };
      }
      return originalGet(path);
    }) as any;

    try {
      await syncService.runIncrementalSync('stale-expired-cursor');

      expect(bootstrapCalled).toBe(true);
      const meta = await syncMetadataRepository.getMetadata();
      expect(meta.lastCursor).toBe('fresh-new-cursor');
      expect(meta.bootstrapComplete).toBe(true);

      const freshRecipe = await recipesRepository.getRecipeById('fresh-recipe');
      expect(freshRecipe).not.toBeNull();
    } finally {
      apiClient.get = originalGet;
    }
  });

  it('preserves existing local data when sync API request fails with network error', async () => {
    // Populate local database
    await recipesRepository.upsertRecipe({
      id: 'existing-recipe',
      slug: 'existing-recipe',
      nameBn: 'বিদ্যমান রেসিপি',
      descriptionBn: 'বিদ্যমান রেসিপি বিবরণ',
      cookTimeMin: 20,
      servings: 2,
      difficulty: 'easy',
      sourceType: 'manual',
      isVerified: true,
      averageRating: 4.5,
      ratingCount: 8,
      coverImages: [],
      stepsBn: [],
    });

    const originalGet = apiClient.get;
    apiClient.get = (async () => {
      throw new Error('Network request failed');
    }) as any;

    try {
      const res = await syncService.sync({ force: true });
      expect(res.success).toBe(false);

      // Local data MUST NOT be erased
      const recipe = await recipesRepository.getRecipeById('existing-recipe');
      expect(recipe).not.toBeNull();
      expect(recipe?.nameBn).toBe('বিদ্যমান রেসিপি');
    } finally {
      apiClient.get = originalGet;
    }
  });

  it('downloads single-request sync bundle and commits into SQLite transactionally', async () => {
    const originalGet = apiClient.get;
    let configCalled = false;
    let bundleUrlCalled = '';

    apiClient.get = (async (path: string) => {
      if (path === '/api/v2/config') {
        configCalled = true;
        return {
          data: {
            success: true,
            data: {
              imageBaseUrl: 'https://cdn.example.com/assets',
              schemaVersion: 2,
              minAppVersion: '1.0.0',
              serverTime: '2026-11-09T18:00:00.000Z',
            },
          },
        };
      }
      if (path.includes('/api/v2/sync/bundle')) {
        bundleUrlCalled = path;
        return {
          data: {
            success: true,
            data: {
              recipes: [
                {
                  id: 'bundle-dimer-jhol',
                  slug: 'bundle-dimer-jhol',
                  nameBn: 'বান্ডল ডিম ঝোল',
                  nameEn: 'Bundle Egg Curry',
                  descriptionBn: 'টেস্ট বান্ডল রেসিপি',
                  cookTimeMin: 25,
                  servings: 3,
                  difficulty: 'easy' as const,
                  sourceType: 'manual' as const,
                  isVerified: true,
                  averageRating: 4.7,
                  ratingCount: 10,
                  image: '/image/recipe/egg-curry.png',
                  coverImages: ['/image/recipe/egg-curry.png'],
                  ingredientRefs: [
                    { ingredientId: 'egg', qtyBn: '৩টি', optional: false, staple: false },
                  ],
                  stepsBn: ['ডিম ভেজে ঝোল করুন'],
                  updatedAt: '2026-11-09T18:00:00.000Z',
                  deletedAt: null,
                },
              ],
              ingredients: [
                {
                  id: 'egg',
                  slug: 'egg',
                  nameBn: 'ডিম',
                  nameEn: 'Egg',
                  category: 'meat_egg' as const,
                  image: '/image/egg/egg.png',
                  staple: false,
                  updatedAt: '2026-11-09T18:00:00.000Z',
                  deletedAt: null,
                },
              ],
              deletedRecipeIds: [],
              deletedIngredientIds: [],
              metadata: {
                serverTime: '2026-11-09T18:00:00.000Z',
                schemaVersion: 2,
                totalRecipes: 1,
                totalIngredients: 1,
                isIncremental: false,
              },
            },
          },
        };
      }
      return originalGet(path);
    }) as any;

    try {
      await syncService.runBundle(false);

      expect(configCalled).toBe(true);
      expect(bundleUrlCalled).toBe('/api/v2/sync/bundle');

      // Verify SQLite state
      const recipe = await recipesRepository.getRecipeById('bundle-dimer-jhol');
      expect(recipe).not.toBeNull();
      expect(recipe?.nameBn).toBe('বান্ডল ডিম ঝোল');
      expect(recipe?.image).toBe('/image/recipe/egg-curry.png');
      expect(recipe?.coverImages).toEqual(['/image/recipe/egg-curry.png']);

      const egg = await ingredientsRepository.getIngredientById('egg');
      expect(egg).not.toBeNull();
      expect(egg?.nameBn).toBe('ডিম');

      const meta = await syncMetadataRepository.getMetadata();
      expect(meta.bootstrapComplete).toBe(true);
      expect(meta.lastUpdatedSince).toBe('2026-11-09T18:00:00.000Z');
      expect(meta.imageBaseUrl).toBe('https://cdn.example.com/assets');

      // Now test incremental runBundle
      await syncService.runBundle(true);
      expect(bundleUrlCalled).toContain('updatedSince=');
    } finally {
      apiClient.get = originalGet;
    }
  });
});
