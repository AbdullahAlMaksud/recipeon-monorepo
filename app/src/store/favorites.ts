import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { SuggestedRecipe } from '@/lib/types';
import { userDataRepository } from '@/db';

type FavoritesState = {
  /** Full recipe snapshots stored locally in SQLite, isolated from API catalog sync. */
  items: Record<string, SuggestedRecipe>;
  toggle: (recipe: SuggestedRecipe) => void;
  loadFromDatabase: () => Promise<void>;
};

export const useFavorites = create<FavoritesState>()(
  persist(
    (set) => ({
      items: {},
      loadFromDatabase: async () => {
        try {
          const list = await userDataRepository.getAllSavedRecipes();
          if (list && list.length > 0) {
            const map: Record<string, SuggestedRecipe> = {};
            for (const r of list) {
              if (r.id) map[r.id] = r;
            }
            set({ items: map });
          }
        } catch (err) {
          if (__DEV__) {
            console.warn('[useFavorites] Error loading saved recipes from SQLite:', err);
          }
        }
      },
      toggle: (recipe) =>
        set((s) => {
          const next = { ...s.items };
          const recipeId = recipe.id || (recipe as any).slug;
          if (next[recipeId]) {
            delete next[recipeId];
            userDataRepository.removeSavedRecipe(recipeId).catch(() => {});
          } else {
            next[recipeId] = recipe;
            userDataRepository.saveRecipe(recipe).catch(() => {});
          }
          return { items: next };
        }),
    }),
    { name: 'favorites-v1', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

