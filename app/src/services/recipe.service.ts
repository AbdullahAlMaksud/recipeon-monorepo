import { mockSuggestions } from '@/data';
import ingredientsData from '@/data/ingredients.json';
import recipesData from '@/data/recipes.json';
import { INGREDIENT_IMAGES } from '@/lib/ingredient-images';
import type { SuggestedRecipe, SuggestResponse } from '@/lib/types';
import { apiClient, USE_MOCK } from './api-client';

/**
 * Fallback helper to find and format a recipe directly from bundled JSON
 */
export const getBundledRecipe = (id: string): SuggestedRecipe | null => {
  if (!id) return null;

  const catalogRecipe = (recipesData.recipes as any[]).find(
    (r) => r.id === id || r.slug === id || r._id === id,
  );
  if (!catalogRecipe) return null;

  const ingMap = new Map((ingredientsData.ingredients as any[]).map((i) => [i.slug || i.id, i]));
  const cover =
    (Array.isArray(catalogRecipe.coverImages) && catalogRecipe.coverImages[0]) ||
    catalogRecipe.image ||
    '';

  return {
    _id: String(catalogRecipe._id || ''),
    slug: catalogRecipe.slug,
    id: catalogRecipe.slug,
    source: 'catalog',
    nameBn: catalogRecipe.nameBn,
    nameEn: catalogRecipe.nameEn || '',
    descriptionBn: catalogRecipe.descriptionBn || '',
    cookTimeMin: catalogRecipe.cookTimeMin || 30,
    servings: catalogRecipe.servings || 2,
    difficulty: catalogRecipe.difficulty || 'medium',
    coverImages: Array.isArray(catalogRecipe.coverImages) ? catalogRecipe.coverImages : cover ? [cover] : [],
    image: cover,
    nutrition: catalogRecipe.nutrition,
    ingredients: (catalogRecipe.ingredients || []).map((i: any) => {
      const slug = i.ingredientSlug || i.itemId || '';
      const ing = ingMap.get(slug);
      const img = i.image || i.imageUrl || ing?.image || INGREDIENT_IMAGES[slug] || '';
      return {
        ingredientSlug: slug,
        itemId: i.itemId || slug,
        nameBn: ing?.nameBn ?? slug,
        nameEn: ing?.nameEn ?? '',
        image: img,
        imageUrl: img,
        qtyBn: i.qtyBn || '',
        optional: Boolean(i.optional),
        staple: Boolean(ing?.staple),
        status: ing?.staple ? 'staple' : 'have',
      };
    }),
    stepsBn: catalogRecipe.stepsBn || [],
    tipsBn: catalogRecipe.tipsBn || '',
    videoUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(catalogRecipe.videoQuery || catalogRecipe.nameBn)}`,
    matchPercent: 100,
    missing: [],
    reasonBn: 'রেসিপির বিস্তারিত বিবরণ।',
  };
};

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
 * NEVER returns undefined (returns SuggestedRecipe or null)
 */
export const fetchRecipeById = async (id: string): Promise<SuggestedRecipe | null> => {
  if (!id) return null;

  if (!USE_MOCK) {
    try {
      const res = await apiClient.get<{ success: boolean; data: any }>(
        `/get-recipe?id=${encodeURIComponent(id)}`,
      );
      if (res.data?.success && res.data.data) {
        return mapApiRecipe(res.data.data, 'catalog');
      }
    } catch {
      if (__DEV__) {
        console.log(`[recipe.service] Server unavailable for recipe "${id}", using bundled catalog.`);
      }
    }
  }

  // Graceful fallback to bundled catalog
  return getBundledRecipe(id);
};

/**
 * Fetch Catalog suggestions matching ingredients (Fast, no AI overhead)
 */
export const fetchCatalogSuggestions = async (items: string[]): Promise<SuggestedRecipe[]> => {
  if (items.length === 0) return [];
  if (USE_MOCK) {
    const mock = await mockSuggestions(items);
    return mock.suggestions.filter((s) => s.source === 'catalog');
  }

  try {
    const res = await apiClient.get<{ success: boolean; data: any[] }>(
      `/get-recipes?ingredients=${encodeURIComponent(items.join(','))}&source=catalog&limit=25`,
    );
    if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
      return res.data.data.map((r) => mapApiRecipe(r, 'catalog'));
    }
  } catch {
    if (__DEV__) {
      console.log('[recipe.service] Server catalog unavailable, using offline mock matching.');
    }
  }

  const fallback = await mockSuggestions(items);
  return fallback.suggestions.filter((s) => s.source === 'catalog');
};

/**
 * Fetch previously saved AI recipes matching the selected ingredients from MongoDB
 */
export const fetchSavedAiRecipes = async (items: string[]): Promise<SuggestedRecipe[]> => {
  if (items.length === 0 || USE_MOCK) return [];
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
 * Automatically persists to MongoDB ai_recipes on the server.
 */
export const generateAiSuggestions = async (items: string[]): Promise<SuggestedRecipe[]> => {
  if (items.length === 0) return [];

  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 800));
    return [
      {
        _id: `mock-ai-${Date.now()}`,
        id: `ai-mock-1`,
        slug: `ai-mock-1`,
        source: 'ai',
        nameBn: `${items.slice(0, 2).join(' ও ')} স্পেশাল তরকারি`,
        nameEn: 'AI Special Curry',
        descriptionBn: 'আপনার ফ্রিজের উপকরণ মিলিয়ে তৈরি ঘরোয়া রেসিপি।',
        cookTimeMin: 25,
        servings: 3,
        difficulty: 'easy',
        coverImages: [],
        ingredients: items.map((i) => ({ nameBn: i, qtyBn: 'পরিমাণমতো', optional: false, status: 'have' })),
        stepsBn: ['উপকরণগুলো ভালো করে ধুয়ে কেটে নিন।', 'হালকা আঁচে মশলা কষিয়ে রান্না করুন।'],
        matchPercent: 100,
        missing: [],
        reasonBn: 'নতুন আইডিয়া, আপনার আইটেম দিয়ে দারুণ হবে।',
        videoUrl: '',
      },
    ];
  }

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
  } catch {
    // If server AI fails, provide clean offline AI fallback
    const fallback = await mockSuggestions(items);
    return fallback.suggestions.filter((s) => s.source === 'ai');
  }
};

/**
 * Full suggestions endpoint (POST /suggest) returning both catalog + AI
 */
export const fetchSuggestions = async (items: string[]): Promise<SuggestResponse> => {
  if (items.length === 0) return { suggestions: [], aiUsed: false };
  if (USE_MOCK) return mockSuggestions(items);

  try {
    const res = await apiClient.post<SuggestResponse>('/suggest', { items });
    return res.data;
  } catch {
    return mockSuggestions(items);
  }
};
