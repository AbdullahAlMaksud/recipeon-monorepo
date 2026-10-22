import { mockIngredients } from '@/data';
import type { Ingredient } from '@/lib/types';
import { apiClient, USE_MOCK } from './api-client';

export interface IngredientFilterOptions {
  search?: string;
  category?: string;
  staple?: 'true' | 'false' | 'all';
  sortBy?: 'category' | 'name' | 'nameBn' | 'nameEn';
  order?: 'asc' | 'desc';
}

/**
 * Fetch available ingredients with server-side query filters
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

  if (!USE_MOCK) {
    try {
      const res = await apiClient.get<Ingredient[] | { success: boolean; data: Ingredient[] }>(path);
      const data = res.data;
      const items = Array.isArray(data) ? data : data?.data;
      if (Array.isArray(items) && items.length > 0) {
        return items;
      }
    } catch {
      if (__DEV__) {
        console.log('[ingredient.service] Server unavailable, applying filters to local bundled ingredients.');
      }
    }
  }

  // Graceful offline fallback with identical filtering logic
  let local: Ingredient[] = [...(await mockIngredients())];
  if (options?.staple === 'false' || !options?.staple) {
    local = local.filter((i) => !i.staple && i.category !== 'staple');
  } else if (options?.staple === 'true') {
    local = local.filter((i) => Boolean(i.staple || i.category === 'staple'));
  }

  if (options?.category && options.category !== 'all') {
    local = local.filter((i) => i.category === options.category);
  }

  if (options?.search && options.search.trim()) {
    const s = options.search.trim().toLowerCase();
    local = local.filter(
      (i) =>
        i.nameBn.toLowerCase().includes(s) ||
        i.nameEn.toLowerCase().includes(s) ||
        i.slug.toLowerCase().includes(s),
    );
  }

  if (options?.sortBy === 'name' || options?.sortBy === 'nameBn') {
    local.sort((a, b) =>
      options.order === 'desc' ? b.nameBn.localeCompare(a.nameBn) : a.nameBn.localeCompare(b.nameBn),
    );
  } else if (options?.sortBy === 'nameEn') {
    local.sort((a, b) =>
      options.order === 'desc' ? b.nameEn.localeCompare(a.nameEn) : a.nameEn.localeCompare(b.nameEn),
    );
  }

  return local;
};
