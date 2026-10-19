import { useQuery, useQueryClient } from '@tanstack/react-query';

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

/** Finds a recipe from the latest suggestion results, falling back to saved favorites. */
export function useRecipeById(id: string | undefined): SuggestedRecipe | undefined {
  const queryClient = useQueryClient();
  const favorite = useFavorites((s) => (id ? s.items[id] : undefined));
  if (!id) return undefined;

  for (const [, data] of queryClient.getQueriesData<SuggestResponse>({ queryKey: ['suggest'] })) {
    const hit = data?.suggestions.find((r) => r.id === id);
    if (hit) return hit;
  }
  return favorite;
}
