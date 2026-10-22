import { useQuery, useQueryClient } from '@tanstack/react-query';

import type { SuggestedRecipe, SuggestResponse } from '@/lib/types';
import { useFavorites } from '@/store/favorites';
import { fetchIngredients, type IngredientFilterOptions } from './ingredient.service';
import {
  fetchCatalogSuggestions,
  fetchRecipeById,
  fetchSuggestions,
  generateAiSuggestions,
  getBundledRecipe,
} from './recipe.service';

const HOUR = 60 * 60 * 1000;

export const useIngredients = (filter?: IngredientFilterOptions) => {
  return useQuery({
    queryKey: ['ingredients', filter],
    queryFn: () => fetchIngredients(filter),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
};

/**
 * Fetch catalog suggestions matching selected ingredients.
 */
export const useCatalogSuggestions = (items: string[]) => {
  const key = [...items].sort();
  return useQuery({
    queryKey: ['catalog-suggestions', key],
    queryFn: () => fetchCatalogSuggestions(key),
    enabled: key.length > 0,
    staleTime: 15 * 60 * 1000,
  });
};

/**
 * Fetch / Generate AI suggestions on demand.
 */
export const useAiSuggestions = (items: string[], options?: { enabled?: boolean }) => {
  const key = [...items].sort();
  return useQuery({
    queryKey: ['ai-suggestions', key],
    queryFn: () => generateAiSuggestions(key),
    enabled: Boolean(options?.enabled && key.length > 0),
    staleTime: HOUR,
    retry: 1,
  });
};

/**
 * Full suggestions hook for backward compatibility
 */
export const useSuggestions = (items: string[]) => {
  const key = [...items].sort();
  return useQuery({
    queryKey: ['suggest', key],
    queryFn: () => fetchSuggestions(key),
    enabled: key.length > 0,
    staleTime: HOUR,
    retry: false,
  });
};

/**
 * TanStack query to fetch single recipe by ID.
 * Guaranteed to return null instead of undefined to satisfy TanStack Query requirements.
 */
export const useRecipeDetailsQuery = (id: string | undefined) => {
  return useQuery({
    queryKey: ['recipe-details', id],
    queryFn: async (): Promise<SuggestedRecipe | null> => {
      if (!id) return null;
      const res = await fetchRecipeById(id);
      return res ?? null;
    },
    enabled: Boolean(id),
    staleTime: HOUR,
    retry: 1,
  });
};

/**
 * Finds a recipe from cached suggestions, server query, favorites, or bundled catalog.
 */
export const useRecipeById = (id: string | undefined): SuggestedRecipe | undefined => {
  const queryClient = useQueryClient();
  const favorites = useFavorites((s) => s.items);
  const serverQuery = useRecipeDetailsQuery(id);

  if (!id) return undefined;

  // 1. Look in server query response
  if (serverQuery.data) return serverQuery.data;

  // 2. Look in cached AI suggestions
  for (const [, data] of queryClient.getQueriesData<any>({ queryKey: ['ai-suggestions'] })) {
    if (Array.isArray(data)) {
      const hit = data.find((r) => r.id === id || r.slug === id || r._id === id);
      if (hit) return hit;
    }
  }

  // 3. Look in cached catalog suggestions
  for (const [, data] of queryClient.getQueriesData<any>({ queryKey: ['catalog-suggestions'] })) {
    if (Array.isArray(data)) {
      const hit = data.find((r) => r.id === id || r.slug === id || r._id === id);
      if (hit) return hit;
    }
  }

  // 4. Look in legacy suggest cache
  for (const [, data] of queryClient.getQueriesData<SuggestResponse>({ queryKey: ['suggest'] })) {
    const hit = data?.suggestions?.find((r) => r.id === id || r.slug === id || r._id === id);
    if (hit) return hit;
  }

  // 5. Look in favorites
  if (favorites[id]) return favorites[id];
  const favoriteHit = Object.values(favorites).find((r) => r.id === id || r.slug === id || r._id === id);
  if (favoriteHit) return favoriteHit;

  // 6. Look in bundled catalog
  return getBundledRecipe(id) ?? undefined;
};
