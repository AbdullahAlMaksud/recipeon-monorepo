import { INGREDIENT_IMAGES } from '@/lib/ingredient-images';
import type { SuggestedRecipe, SuggestResponse } from '@/lib/types';
import { apiClient } from './api-client';

/**
 * Helper to map server recipe format into UI SuggestedRecipe
 */
export const mapApiRecipe = (r: any, defaultSource: 'catalog' | 'ai'): SuggestedRecipe => {
  const isAi = r.source === 'ai' || r.isAi || (typeof r.id === 'string' && r.id.startsWith('ai-'));
  const cover = r.coverImage || (Array.isArray(r.coverImages) && r.coverImages[0]) || r.image || '';

  return {
    _id: String(r._id || ''),
    id: r.id || r.slug || r.recipeId,
    slug: r.slug || r.id || r.recipeId,
    source: isAi ? 'ai' : defaultSource,
    nameBn: r.nameBn,
    nameEn: r.nameEn || '',
    descriptionBn: r.descriptionBn || r.description || '',
    cookTimeMin: Number(r.cookTimeMin || r.time) || 30,
    servings: Number(r.servings) || 2,
    difficulty: r.difficulty || 'medium',
    coverImages: Array.isArray(r.coverImages) ? r.coverImages : cover ? [cover] : [],
    image: cover,
    ingredients: Array.isArray(r.ingredients)
      ? r.ingredients.map((i: any) => {
          const slug = i.ingredientSlug || i.itemId || '';
          const img = i.image || i.imageUrl || INGREDIENT_IMAGES[slug] || '';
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
 * Fetch full recipe details by ID or slug via GET /get-recipe?id=...
 * Returns SuggestedRecipe or null if not found (strictly live server data)
 */
export const fetchRecipeById = async (id: string): Promise<SuggestedRecipe | null> => {
  if (!id) return null;

  try {
    const res = await apiClient.get<{ success: boolean; data: any }>(
      `/get-recipe?id=${encodeURIComponent(id)}`,
    );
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
 * Fetch Catalog suggestions matching ingredients (strictly live server data)
 */
export const fetchCatalogSuggestions = async (items: string[]): Promise<SuggestedRecipe[]> => {
  if (items.length === 0) return [];

  try {
    const res = await apiClient.get<{ success: boolean; data: any[] }>(
      `/get-recipes?ingredients=${encodeURIComponent(items.join(','))}&source=catalog&limit=25`,
    );
    if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
      return res.data.data.map((r) => mapApiRecipe(r, 'catalog'));
    }
  } catch (err) {
    if (__DEV__) {
      console.warn('[recipe.service] Error fetching catalog suggestions:', err);
    }
  }

  return [];
};

/**
 * Fetch previously saved AI recipes matching the selected ingredients from MongoDB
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
      return aiOnly;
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
    return res.data || { suggestions: [], aiUsed: false };
  } catch (err) {
    if (__DEV__) {
      console.warn('[recipe.service] Error fetching suggestions:', err);
    }
    return { suggestions: [], aiUsed: false };
  }
};
