import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { SuggestedRecipe } from '@/lib/types';

type FavoritesState = {
  /** Full recipe snapshots, so favorites work offline and without the server. */
  items: Record<string, SuggestedRecipe>;
  toggle: (recipe: SuggestedRecipe) => void;
};

export const useFavorites = create<FavoritesState>()(
  persist(
    (set) => ({
      items: {},
      toggle: (recipe) =>
        set((s) => {
          const next = { ...s.items };
          if (next[recipe.id]) delete next[recipe.id];
          else next[recipe.id] = recipe;
          return { items: next };
        }),
    }),
    { name: 'favorites-v1', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
