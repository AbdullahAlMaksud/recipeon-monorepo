import { ingredientsRepository } from '@/db';
import type { Ingredient } from '@/lib/types';
import { getIngredientPhotoUrl } from './image.service';
import { syncService } from './sync.service';

export interface IngredientFilterOptions {
  search?: string;
  category?: string;
  staple?: 'true' | 'false' | 'all';
  sortBy?: 'category' | 'name' | 'nameBn' | 'nameEn';
  order?: 'asc' | 'desc';
}

/**
 * Fetch available ingredients using local-first SQLite storage.
 * Reads directly from SQLite for instant offline responsiveness.
 * Automatically initiates initial sync if local database is empty.
 */
export const fetchIngredients = async (
  options?: IngredientFilterOptions,
): Promise<Ingredient[]> => {
  try {
    let localItems = await ingredientsRepository.listIngredients(options);

    // If local database is completely empty on fresh install, await initial bootstrap
    if (localItems.length === 0) {
      const totalCount = await ingredientsRepository.countIngredients();
      if (totalCount === 0) {
        await syncService.sync({ force: true }).catch(() => {});
        localItems = await ingredientsRepository.listIngredients(options);
      }
    }

    if (localItems.length > 0) {
      return localItems.map((item) => ({
        _id: item.id,
        id: item.id,
        slug: item.slug,
        nameBn: item.nameBn,
        nameEn: item.nameEn,
        category: item.category,
        image: getIngredientPhotoUrl(item.slug || item.id, item.image),
        staple: item.staple,
      }));
    }
  } catch (err) {
    if (__DEV__) {
      console.warn('[ingredient.service] Error reading ingredients from SQLite:', err);
    }
  }

  return [];
};
