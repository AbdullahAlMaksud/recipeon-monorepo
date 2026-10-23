import { beforeEach, describe, expect, it } from 'bun:test';
import {
  ingredientsRepository,
  recipesRepository,
  ratingsRepository,
  syncMetadataRepository,
  userDataRepository,
  type LocalIngredient,
  type LocalRecipe,
  type LocalRecipeIngredient,
} from '@/db';
import { setDatabaseInstance } from '@/db/connection';
import { createTestDatabase } from './test-db';

describe('SQLite Local Database & Offline Repositories', () => {
  beforeEach(async () => {
    const db = await createTestDatabase();
    setDatabaseInstance(db);
  });

  it('runs initial migrations and establishes schema', async () => {
    const meta = await syncMetadataRepository.getMetadata();
    expect(meta.key).toBe('sync');
    expect(meta.schemaVersion).toBe(2);
    expect(meta.bootstrapComplete).toBe(false);
    expect(meta.lastCursor).toBeNull();
  });

  it('stores and queries ingredients offline', async () => {
    const egg: LocalIngredient = {
      id: 'egg',
      slug: 'egg',
      nameBn: 'ডিম',
      nameEn: 'Egg',
      category: 'meat_egg',
      image: '/image/egg/egg.png',
      staple: false,
    };
    const potato: LocalIngredient = {
      id: 'potato',
      slug: 'potato',
      nameBn: 'আলু',
      nameEn: 'Potato',
      category: 'vegetable',
      image: '/image/vegetable/potato.png',
      staple: false,
    };
    const salt: LocalIngredient = {
      id: 'salt',
      slug: 'salt',
      nameBn: 'লবণ',
      nameEn: 'Salt',
      category: 'staple',
      image: '/image/ingredient/salt.png',
      staple: true,
    };

    await ingredientsRepository.batchUpsertIngredients([egg, potato, salt]);

    const count = await ingredientsRepository.countIngredients();
    expect(count).toBe(3);

    // Filter by category
    const vegList = await ingredientsRepository.listIngredients({ category: 'vegetable' });
    expect(vegList.length).toBe(1);
    expect(vegList[0].id).toBe('potato');

    // Filter by staple
    const staples = await ingredientsRepository.listIngredients({ staple: 'true' });
    expect(staples.length).toBe(1);
    expect(staples[0].id).toBe('salt');

    // Search query in Bengali & English
    const searchEn = await ingredientsRepository.listIngredients({ search: 'pot' });
    expect(searchEn.length).toBe(1);
    expect(searchEn[0].id).toBe('potato');

    const searchBn = await ingredientsRepository.listIngredients({ search: 'ডিম' });
    expect(searchBn.length).toBe(1);
    expect(searchBn[0].id).toBe('egg');
  });

  it('stores and filters recipes with local relational matching', async () => {
    const dimerJhol: LocalRecipe = {
      id: 'dimer-jhol',
      slug: 'dimer-jhol',
      nameBn: 'আলু দিয়ে ডিমের ঝোল',
      nameEn: 'Egg Curry with Potato',
      descriptionBn: 'সুস্বাদু ডিমের ঝোল',
      cookTimeMin: 35,
      servings: 4,
      difficulty: 'easy',
      sourceType: 'manual',
      isVerified: false,
      averageRating: 4.5,
      ratingCount: 10,
      image: '/image/recipe/egg-curry.png',
      coverImages: ['/image/recipe/egg-curry.png'],
      stepsBn: ['ডিম সেদ্ধ করুন', 'মসলা কষিয়ে রান্না করুন'],
    };

    const alooBhorta: LocalRecipe = {
      id: 'aloo-bhorta',
      slug: 'aloo-bhorta',
      nameBn: 'আলু ভর্তা',
      nameEn: 'Mashed Potato',
      descriptionBn: 'বাঙালি আলু ভর্তা',
      cookTimeMin: 15,
      servings: 2,
      difficulty: 'easy',
      sourceType: 'manual',
      isVerified: true,
      averageRating: 4.9,
      ratingCount: 25,
      image: '/image/recipe/aloo-bhorta.png',
      coverImages: ['/image/recipe/aloo-bhorta.png'],
      stepsBn: ['আলু সেদ্ধ করে চটকে নিন'],
    };

    const dimerJholIngs: LocalRecipeIngredient[] = [
      { recipeId: 'dimer-jhol', ingredientId: 'egg', qtyBn: '৪টি', optional: false, staple: false },
      { recipeId: 'dimer-jhol', ingredientId: 'potato', qtyBn: '২টি', optional: false, staple: false },
      { recipeId: 'dimer-jhol', ingredientId: 'salt', qtyBn: 'স্বাদমতো', optional: false, staple: true },
    ];

    const alooBhortaIngs: LocalRecipeIngredient[] = [
      { recipeId: 'aloo-bhorta', ingredientId: 'potato', qtyBn: '৩টি', optional: false, staple: false },
      { recipeId: 'aloo-bhorta', ingredientId: 'mustard-oil', qtyBn: '১ চামচ', optional: false, staple: true },
    ];

    await recipesRepository.upsertRecipe(dimerJhol, dimerJholIngs);
    await recipesRepository.upsertRecipe(alooBhorta, alooBhortaIngs);

    // 1. User selects only "potato":
    // aloo-bhorta requires potato (1/1 non-staple = 100% match)
    // dimer-jhol requires egg + potato (1/2 non-staple = 50% match)
    const matches1 = await recipesRepository.filterByIngredients(['potato'], 50);
    expect(matches1.length).toBe(2);
    expect(matches1[0].recipe.id).toBe('aloo-bhorta');
    expect(matches1[0].matchPercent).toBe(100);
    expect(matches1[0].haveIds).toEqual(['potato']);
    expect(matches1[0].missingIds).toEqual([]);

    expect(matches1[1].recipe.id).toBe('dimer-jhol');
    expect(matches1[1].matchPercent).toBe(50);
    expect(matches1[1].haveIds).toEqual(['potato']);
    expect(matches1[1].missingIds).toEqual(['egg']);

    // 2. User selects both "potato" and "egg":
    // dimer-jhol matches 100% (2/2)
    // aloo-bhorta matches 100% (1/1)
    const matches2 = await recipesRepository.filterByIngredients(['potato', 'egg'], 50);
    expect(matches2.length).toBe(2);
    expect(matches2[0].matchPercent).toBe(100);
    expect(matches2[1].matchPercent).toBe(100);

    // 3. User selects staple ingredient "salt":
    // dimer-jhol uses salt, returned when minPercent = 0
    const matchesStaple = await recipesRepository.filterByIngredients(['salt'], 0);
    expect(matchesStaple.length).toBe(1);
    expect(matchesStaple[0].recipe.id).toBe('dimer-jhol');
    expect(matchesStaple[0].haveIds).toContain('salt');
  });

  it('handles tombstones and deletions safely', async () => {
    const recipe: LocalRecipe = {
      id: 'old-recipe',
      slug: 'old-recipe',
      nameBn: 'পুরনো রেসিপি',
      descriptionBn: '',
      cookTimeMin: 20,
      servings: 2,
      difficulty: 'easy',
      sourceType: 'manual',
      isVerified: false,
      averageRating: 0,
      ratingCount: 0,
      coverImages: [],
      stepsBn: [],
    };

    await recipesRepository.upsertRecipe(recipe);
    expect(await recipesRepository.countRecipes()).toBe(1);

    // Soft delete / tombstone
    await recipesRepository.deleteRecipe('old-recipe');
    expect(await recipesRepository.countRecipes()).toBe(0);

    const fetched = await recipesRepository.getRecipeById('old-recipe');
    expect(fetched).toBeNull();
  });

  it('stores ratings with offline pending state', async () => {
    await ratingsRepository.saveRating({
      recipeId: 'dimer-jhol',
      installationId: 'test-device-uuid-1',
      rating: 5,
      userRating: 5,
      isPendingSync: true,
      updatedAt: new Date().toISOString(),
    });

    const pending = await ratingsRepository.getPendingRatings();
    expect(pending.length).toBe(1);
    expect(pending[0].rating).toBe(5);
    expect(pending[0].isPendingSync).toBe(true);

    // Mark as synced with server aggregates
    await ratingsRepository.markRatingSynced('dimer-jhol', 'test-device-uuid-1', {
      averageRating: 4.8,
      ratingCount: 6,
    });

    const remainingPending = await ratingsRepository.getPendingRatings();
    expect(remainingPending.length).toBe(0);

    const saved = await ratingsRepository.getRating('dimer-jhol', 'test-device-uuid-1');
    expect(saved?.isPendingSync).toBe(false);
    expect(saved?.averageRating).toBe(4.8);
    expect(saved?.ratingCount).toBe(6);
  });

  it('stores saved recipes and history locally, completely isolated from catalog data', async () => {
    const testRecipe: any = {
      id: 'khichuri-special',
      nameBn: 'ভুনা খিচুড়ি',
      nameEn: 'Bhuna Khichuri',
      timeMin: 45,
      servings: 4,
      difficulty: 'medium',
      image: '/image/recipe/khichuri.png',
      matchPercent: 100,
      ingredients: [],
      missing: [],
    };

    // 1. Save recipe to local SQLite
    expect(await userDataRepository.isRecipeSaved('khichuri-special')).toBe(false);
    await userDataRepository.saveRecipe(testRecipe);
    expect(await userDataRepository.isRecipeSaved('khichuri-special')).toBe(true);

    const savedList = await userDataRepository.getAllSavedRecipes();
    expect(savedList.length).toBe(1);
    expect(savedList[0].id).toBe('khichuri-special');
    expect(savedList[0].nameBn).toBe('ভুনা খিচুড়ি');

    // 2. Toggle saved recipe
    const isNowSaved = await userDataRepository.toggleSavedRecipe(testRecipe);
    expect(isNowSaved).toBe(false);
    expect(await userDataRepository.isRecipeSaved('khichuri-special')).toBe(false);

    // Toggle back on
    await userDataRepository.toggleSavedRecipe(testRecipe);
    expect(await userDataRepository.isRecipeSaved('khichuri-special')).toBe(true);

    // 3. Record history (view & cook)
    await userDataRepository.recordHistory(testRecipe, 'view');
    await userDataRepository.recordHistory(testRecipe, 'cook');

    const history = await userDataRepository.getHistory();
    expect(history.length).toBe(2);
    expect(history[0].recipeId).toBe('khichuri-special');
    expect(history.some((h) => h.actionType === 'cook')).toBe(true);
    expect(history.some((h) => h.actionType === 'view')).toBe(true);

    // 4. Clear history
    await userDataRepository.clearHistory();
    const cleared = await userDataRepository.getHistory();
    expect(cleared.length).toBe(0);

    // Saved recipes still intact!
    expect(await userDataRepository.isRecipeSaved('khichuri-special')).toBe(true);
  });
});

