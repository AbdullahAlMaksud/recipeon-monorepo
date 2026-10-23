import type { Ingredient } from '@/lib/types';
import { apiClient } from './api-client';

export interface IngredientFilterOptions {
  search?: string;
  category?: string;
  staple?: 'true' | 'false' | 'all';
  sortBy?: 'category' | 'name' | 'nameBn' | 'nameEn';
  order?: 'asc' | 'desc';
}

/**
 * Fetch available ingredients with server-side query filters.
 * Only fetches live data from the API (no mock/dummy fallback).
 */
export const fetchIngredients = async (
  options?: IngredientFilterOptions,
): Promise<Ingredient[]> => {
  const params = new URLSearchParams();
  params.set('paginate', 'false');

  if (options?.staple && options.staple !== 'all') {
    params.set('staple', options.staple);
  } else if (!options?.staple) {
    params.set('staple', 'false');
  }

  if (options?.search && options.search.trim()) {
    params.set('search', options.search.trim());
  }

  if (options?.category && options.category !== 'all') {
    params.set('category', options.category);
  }

  if (options?.sortBy) {
    params.set('sortBy', options.sortBy);
  }

  if (options?.order) {
    params.set('order', options.order);
  }

  const queryString = params.toString();
  const path = `/get-all-ingrediants?${queryString}`;

  const res = await apiClient.get<Ingredient[] | { success: boolean; data: Ingredient[] }>(path);
  const data = res.data;
  const items = Array.isArray(data) ? data : data?.data;
  if (Array.isArray(items)) {
    return items;
  }

  return [];
};
