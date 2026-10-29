import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import type { SuggestedRecipe, SuggestResponse } from '@/lib/types';
import { useFavorites } from '@/store/favorites';
import { fetchIngredients, type IngredientFilterOptions } from './ingredient.service';
import { ratingsService, type RatingSummaryData } from './ratings.service';
import {
  fetchCatalogSuggestions,
  fetchRecipeById,
  fetchSuggestions,
  generateAiSuggestions,
} from './recipe.service';
import { syncService, type SyncStatusInfo } from './sync.service';

const HOUR = 60 * 60 * 1000;

/**
 * Hook to monitor offline sync status and trigger manual refresh.
 */
export const useSync = () => {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<SyncStatusInfo>(syncService.getStatus());

  useEffect(() => {
    const unsubscribe = syncService.subscribe((newStatus) => {
      setStatus(newStatus);
      // Invalidate queries when sync completes successfully so UI updates immediately
      if (newStatus.state === 'success') {
        queryClient.invalidateQueries({ queryKey: ['ingredients'] });
        queryClient.invalidateQueries({ queryKey: ['catalog-suggestions'] });
        queryClient.invalidateQueries({ queryKey: ['recipe-details'] });
      }
    });
    return unsubscribe;
  }, [queryClient]);

  const triggerSync = async (force = true, full = false, showModal = false) => {
    return syncService.sync({ force, full, showModal });
  };

  return {
    ...status,
    isSyncing: status.state === 'syncing',
    sync: triggerSync,
    openProgressModal: () => syncService.openProgressModal(),
    closeProgressModal: () => syncService.closeProgressModal(),
  };
};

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
 * Reads instantly from local SQLite offline database.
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
 * Reads directly from SQLite with server fallback.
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
 * Finds a recipe from cached suggestions, server query, favorites, or SQLite.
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

  return undefined;
};

/**
 * Hook for managing anonymous device ratings for a recipe.
 */
export const useRecipeRating = (
  recipeId: string | undefined,
  recipeMeta?: { nameBn?: string; sourceType?: string },
) => {
  const queryClient = useQueryClient();

  const query = useQuery<RatingSummaryData | null>({
    queryKey: ['recipe-rating-summary', recipeId],
    queryFn: () => (recipeId ? ratingsService.getRatingSummary(recipeId) : Promise.resolve(null)),
    enabled: Boolean(recipeId),
    staleTime: 5 * 60 * 1000,
  });

  const mutation = useMutation({
    mutationFn: async (rating: number) => {
      if (!recipeId) throw new Error('Recipe ID missing');
      return ratingsService.rateRecipe(recipeId, rating, recipeMeta);
    },
    onSuccess: (data) => {
      // Optimistically update query cache
      queryClient.setQueryData<RatingSummaryData | null>(
        ['recipe-rating-summary', recipeId],
        (old) => ({
          recipeId: recipeId!,
          averageRating: data.averageRating,
          ratingCount: data.ratingCount,
          myRating: data.myRating,
          userRating: data.myRating,
        }),
      );
      // Invalidate recipe details query to update averageRating in the recipe view
      queryClient.invalidateQueries({ queryKey: ['recipe-details', recipeId] });
    },
  });

  return {
    summary: query.data,
    isLoading: query.isLoading,
    isSubmitting: mutation.isPending,
    submitRating: mutation.mutateAsync,
  };
};
