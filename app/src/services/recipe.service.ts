import { ingredientsRepository, recipesRepository, type LocalRecipe, type LocalRecipeIngredient } from '@/db';
import type { SuggestedRecipe, SuggestResponse } from '@/lib/types';
import { apiClient } from './api-client';
import { getIngredientPhotoUrl, getRecipeCoverUrls } from './image.service';
import { syncService } from './sync.service';

/**
 * Helper to map server recipe format into UI SuggestedRecipe
 */
export const mapApiRecipe = (r: any, defaultSource: 'catalog' | 'ai'): SuggestedRecipe => {
  const isAi = r.source === 'ai' || r.sourceType === 'ai' || r.isAi || (typeof r.id === 'string' && r.id.startsWith('ai-'));
  const { primary: resolvedCover, all: resolvedCovers } = getRecipeCoverUrls(
    r.image || r.coverImage,
    r.coverImages,
  );

  return {
    _id: String(r._id || r.id || ''),
    id: r.id || r.slug || r.recipeId,
    slug: r.slug || r.id || r.recipeId,
    source: isAi ? 'ai' : defaultSource,
    sourceType: isAi ? 'ai' : 'manual',
    isVerified: Boolean(r.isVerified),
    averageRating: Number(r.averageRating) || 0,
    ratingCount: Number(r.ratingCount) || 0,
    nameBn: r.nameBn,
    nameEn: r.nameEn || '',
    descriptionBn: r.descriptionBn || r.description || '',
    cookTimeMin: Number(r.cookTimeMin || r.time) || 30,
    servings: Number(r.servings) || 2,
    difficulty: r.difficulty || 'medium',
    coverImages: resolvedCovers.length > 0 ? resolvedCovers : resolvedCover ? [resolvedCover] : [],
    image: resolvedCover || (resolvedCovers[0] ?? ''),
    ingredients: Array.isArray(r.ingredients)
      ? r.ingredients.map((i: any) => {
          const slug = i.ingredientId || i.ingredientSlug || i.itemId || '';
          const img = getIngredientPhotoUrl(slug, i.image || i.imageUrl);
          return {
            ingredientSlug: slug,
            itemId: i.itemId || slug,
            nameBn: i.nameBn || slug,
            nameEn: i.nameEn || '',
            image: img,
            imageUrl: img,
            qtyBn: i.qtyBn || '',
            optional: Boolean(i.optional),
            staple: Boolean(i.staple),
            status: i.status || (i.staple ? 'staple' : 'have'),
          };
        })
      : [],
    stepsBn: r.stepsBn || r.steps || [],
    tipsBn: r.tipsBn || r.tips || '',
    videoUrl: r.videoUrl || '',
    matchPercent: Number(r.matchPercent) || 100,
    missing: Array.isArray(r.missing) ? r.missing : [],
    reasonBn: r.reasonBn || (isAi ? 'AI-এর নতুন আইডিয়া, আপনার আইটেম দিয়ে তৈরি।' : 'ক্যাটালগ থেকে বাছাই করা রেসিপি।'),
    nutrition: r.nutrition,
  };
};

/**
 * Map local SQLite recipe and ingredients to UI SuggestedRecipe
 */
export const mapLocalRecipeToSuggested = (
  recipe: LocalRecipe,
  ingredients: LocalRecipeIngredient[],
  options?: {
    matchPercent?: number;
    haveIds?: string[];
    missingIds?: string[];
  },
): SuggestedRecipe => {
  const isAi = recipe.sourceType === 'ai';
  const { primary: resolvedCover, all: resolvedCovers } = getRecipeCoverUrls(
    recipe.image,
    recipe.coverImages,
  );

  const mappedIngredients = ingredients.map((ing) => {
    const img = getIngredientPhotoUrl(ing.ingredientId);
    const isHave = options?.haveIds ? options.haveIds.includes(ing.ingredientId) : true;

    return {
      ingredientSlug: ing.ingredientId,
      itemId: ing.ingredientId,
      nameBn: ing.ingredientId,
      nameEn: ing.ingredientId,
      image: img,
      imageUrl: img,
      qtyBn: ing.qtyBn || '',
      optional: ing.optional,
      staple: ing.staple,
      status: ing.staple ? 'staple' : isHave ? 'have' : 'missing',
    };
  });

  return {
    _id: recipe.id,
    id: recipe.id,
    slug: recipe.slug,
    source: isAi ? 'ai' : 'catalog',
    sourceType: recipe.sourceType,
    isVerified: recipe.isVerified,
    averageRating: recipe.averageRating,
    ratingCount: recipe.ratingCount,
    nameBn: recipe.nameBn,
    nameEn: recipe.nameEn || '',
    descriptionBn: recipe.descriptionBn,
    cookTimeMin: recipe.cookTimeMin,
    servings: recipe.servings,
    difficulty: recipe.difficulty,
    coverImages: resolvedCovers.length > 0 ? resolvedCovers : resolvedCover ? [resolvedCover] : [],
    image: resolvedCover || (resolvedCovers[0] ?? ''),
    ingredients: mappedIngredients as any,
    stepsBn: recipe.stepsBn,
    tipsBn: recipe.tipsBn,
    videoUrl: recipe.videoUrl || '',
    matchPercent: options?.matchPercent ?? 100,
    missing: options?.missingIds ?? [],
    reasonBn: isAi ? 'AI-এর নতুন আইডিয়া, আপনার আইটেম দিয়ে তৈরি।' : 'ক্যাটালগ থেকে বাছাই করা রেসিপি।',
    nutrition: recipe.nutrition,
  };
};

/**
 * Fetch full recipe details by ID or slug.
 * Local-first: reads immediately from SQLite; falls back to server if missing.
 */
export const fetchRecipeById = async (id: string): Promise<SuggestedRecipe | null> => {
  if (!id) return null;

  try {
    // 1. Try local SQLite database first
    const local = await recipesRepository.getRecipeById(id);
    if (local) {
      // Also look up ingredients to enrich names/images if available
      const enrichedIngredients = await Promise.all(
        local.ingredients.map(async (ing) => {
          const ingMeta = await ingredientsRepository.getIngredientById(ing.ingredientId);
          return {
            ...ing,
            nameBn: ingMeta?.nameBn || ing.ingredientId,
            nameEn: ingMeta?.nameEn || ing.ingredientId,
            image: getIngredientPhotoUrl(ing.ingredientId, ingMeta?.image),
          };
        }),
      );

      const result = mapLocalRecipeToSuggested(local, local.ingredients);
      result.ingredients = enrichedIngredients.map((i) => ({
        ingredientSlug: i.ingredientId,
        itemId: i.ingredientId,
        nameBn: i.nameBn,
        nameEn: i.nameEn,
        image: i.image,
        imageUrl: i.image,
        qtyBn: i.qtyBn,
        optional: i.optional,
        staple: i.staple,
        status: i.staple ? 'staple' : 'have',
      }));
      return result;
    }

    // 2. Fall back to live server API
    const res = await apiClient.get<{ success: boolean; data: any }>(
      `/api/v2/recipes/${encodeURIComponent(id)}`,
    ).catch(async () => {
      // Fallback to V1
      return apiClient.get<{ success: boolean; data: any }>(
        `/get-recipe?id=${encodeURIComponent(id)}`,
      );
    });

    if (res.data?.success && res.data.data) {
      return mapApiRecipe(res.data.data, 'catalog');
    }
  } catch (err) {
    if (__DEV__) {
      console.warn(`[recipe.service] Error fetching recipe "${id}":`, err);
    }
  }

  return null;
};

/**
 * Fetch Catalog suggestions matching ingredients.
 * Local-first: performs instant offline relational matching in SQLite!
 */
export const fetchCatalogSuggestions = async (items: string[]): Promise<SuggestedRecipe[]> => {
  if (items.length === 0) return [];

  try {
    // 0. If local SQLite has 0 recipes on fresh launch, await bootstrap sync
    const recipeCount = await recipesRepository.countRecipes();
    if (recipeCount === 0) {
      await syncService.sync({ force: true }).catch(() => {});
    }

    // 1. Instant offline relational query against SQLite database (minPercent = 0 matches any selected ingredient)
    const localMatches = await recipesRepository.filterByIngredients(items, 0);

    if (localMatches.length > 0) {
      // Enrich ingredient labels and photos from local ingredients table
      const enriched = await Promise.all(
        localMatches.map(async (match) => {
          const suggested = mapLocalRecipeToSuggested(match.recipe, match.ingredients, {
            matchPercent: match.matchPercent,
            haveIds: match.haveIds,
            missingIds: match.missingIds,
          });

          // Enrich ingredient details
          const enrichedIngs = await Promise.all(
            suggested.ingredients.map(async (ing) => {
              const slug = ing.ingredientSlug || ing.itemId || '';
              const ingMeta = await ingredientsRepository.getIngredientById(slug);
              const photo = getIngredientPhotoUrl(slug, ingMeta?.image || ing.image);

              return {
                ...ing,
                nameBn: ingMeta?.nameBn || ing.nameBn,
                nameEn: ingMeta?.nameEn || ing.nameEn,
                image: photo,
                imageUrl: photo,
              };
            }),
          );

          suggested.ingredients = enrichedIngs;
          return suggested;
        }),
      );

      return enriched;
    }

    // 2. If SQLite returned no matches (e.g. database not yet bootstrapped), fall back to server API
    const res = await apiClient.get<{ success: boolean; data: any[] }>(
      `/get-recipes?ingredients=${encodeURIComponent(items.join(','))}&source=catalog&limit=25`,
    );
    if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
      return res.data.data.map((r) => mapApiRecipe(r, 'catalog'));
    }
  } catch (err) {
    if (__DEV__) {
      console.warn('[recipe.service] Error in fetchCatalogSuggestions:', err);
    }
  }

  return [];
};

/**
 * Fetch previously saved AI recipes matching the selected ingredients from MongoDB or SQLite
 */
export const fetchSavedAiRecipes = async (items: string[]): Promise<SuggestedRecipe[]> => {
  if (items.length === 0) return [];
  try {
    const res = await apiClient.get<{ success: boolean; data: any[] }>(
      `/get-recipes?ingredients=${encodeURIComponent(items.join(','))}&source=ai&limit=20`,
    );
    if (res.data?.success && Array.isArray(res.data.data)) {
      return res.data.data.map((r) => mapApiRecipe(r, 'ai'));
    }
  } catch {
    // Quiet in offline mode
  }
  return [];
};

/**
 * Generate fresh AI ideas via Gemini AI using POST /suggest
 * Persisted to MongoDB ai_recipes on the server. Strictly live API.
 */
export const generateAiSuggestions = async (items: string[]): Promise<SuggestedRecipe[]> => {
  if (items.length === 0) return [];

  try {
    const res = await apiClient.post<SuggestResponse>('/suggest', { items });
    const suggestions = res.data?.suggestions || [];
    const aiOnly = suggestions.filter((s) => s.source === 'ai');

    if (aiOnly.length > 0) {
      return aiOnly.map((r) => mapApiRecipe(r, 'ai'));
    }

    const saved = await fetchSavedAiRecipes(items);
    if (saved.length > 0) return saved;

    return [];
  } catch (err) {
    if (__DEV__) {
      console.warn('[recipe.service] Error generating AI suggestions:', err);
    }
    return [];
  }
};

/**
 * Full suggestions endpoint (POST /suggest) returning live catalog + AI suggestions
 */
export const fetchSuggestions = async (items: string[]): Promise<SuggestResponse> => {
  if (items.length === 0) return { suggestions: [], aiUsed: false };

  try {
    const res = await apiClient.post<SuggestResponse>('/suggest', { items });
    if (res.data?.suggestions) {
      return {
        suggestions: res.data.suggestions.map((r) => mapApiRecipe(r, r.source || 'catalog')),
        aiUsed: res.data.aiUsed,
      };
    }
    return { suggestions: [], aiUsed: false };
  } catch (err) {
    if (__DEV__) {
      console.warn('[recipe.service] Error fetching suggestions:', err);
    }
    return { suggestions: [], aiUsed: false };
  }
};
