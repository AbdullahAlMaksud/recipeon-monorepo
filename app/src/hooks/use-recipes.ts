import { useQuery, useQueryClient } from '@tanstack/react-query';

import ingredientsData from '@/data/ingredients.json';
import recipesData from '@/data/recipes.json';
import { fetchIngredients, fetchSuggestions } from '@/lib/api';
import type { SuggestedRecipe, SuggestResponse } from '@/lib/types';
import { useFavorites } from '@/store/favorites';

const HOUR = 60 * 60 * 1000;

export function useIngredients() {
  return useQuery({
    queryKey: ['ingredients'],
    queryFn: fetchIngredients,
    staleTime: Infinity,
    retry: 1,
  });
}

/** Cached per (sorted) item set, so going back and re-tapping the same fridge is instant and free. */
export function useSuggestions(items: string[]) {
  const key = [...items].sort();
  return useQuery({
    queryKey: ['suggest', key],
    queryFn: () => fetchSuggestions(key),
    enabled: key.length > 0,
    staleTime: HOUR,
    retry: false,
  });
}

/** Finds a recipe from the latest suggestion results, falling back to saved favorites or catalog. */
export function useRecipeById(id: string | undefined): SuggestedRecipe | undefined {
  const queryClient = useQueryClient();
  const favorites = useFavorites((s) => s.items);
  if (!id) return undefined;

  // 1. Look in cached suggestions
  for (const [, data] of queryClient.getQueriesData<SuggestResponse>({ queryKey: ['suggest'] })) {
    const hit = data?.suggestions.find((r) => r.id === id || r.slug === id || r._id === id);
    if (hit) return hit;
  }

  // 2. Look in favorites
  if (favorites[id]) return favorites[id];
  const favoriteHit = Object.values(favorites).find((r) => r.id === id || r.slug === id || r._id === id);
  if (favoriteHit) return favoriteHit;

  // 3. Look in bundled catalog
  const catalogRecipe = (recipesData.recipes as any[]).find(
    (r) => r.id === id || r.slug === id || r._id === id,
  );
  if (catalogRecipe) {
    const ingMap = new Map((ingredientsData.ingredients as any[]).map((i) => [i.slug || i.id, i]));
    return {
      _id: catalogRecipe._id,
      slug: catalogRecipe.slug,
      id: catalogRecipe.slug,
      source: 'catalog',
      nameBn: catalogRecipe.nameBn,
      nameEn: catalogRecipe.nameEn,
      descriptionBn: catalogRecipe.descriptionBn,
      cookTimeMin: catalogRecipe.cookTimeMin,
      servings: catalogRecipe.servings,
      difficulty: catalogRecipe.difficulty,
      coverImages: catalogRecipe.coverImages || [],
      image: catalogRecipe.coverImages?.[0],
      nutrition: catalogRecipe.nutrition,
      ingredients: (catalogRecipe.ingredients || []).map((i: any) => {
        const slug = i.ingredientSlug || i.itemId;
        const ing = ingMap.get(slug);
        return {
          ingredientSlug: slug,
          nameBn: ing?.nameBn ?? slug,
          qtyBn: i.qtyBn,
          optional: Boolean(i.optional),
          status: ing?.staple ? 'staple' : 'have',
        };
      }),
      stepsBn: catalogRecipe.stepsBn || [],
      tipsBn: catalogRecipe.tipsBn,
      videoUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(catalogRecipe.videoQuery || catalogRecipe.nameBn)}`,
      matchPercent: 100,
      missing: [],
      reasonBn: 'রেসিপির বিস্তারিত বিবরণ।',
    };
  }

  return undefined;
}
