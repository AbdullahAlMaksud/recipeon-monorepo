import { create } from 'zustand';

type FridgeState = {
  /** Selected ingredient ids, in the order the user tapped them. */
  selected: string[];
  toggle: (id: string) => void;
  setAll: (ids: string[]) => void;
  clear: () => void;
};

export const useFridge = create<FridgeState>((set) => ({
  selected: [],
  toggle: (id) =>
    set((s) => ({
      selected: s.selected.includes(id) ? s.selected.filter((x) => x !== id) : [...s.selected, id],
    })),
  setAll: (ids) => set({ selected: [...new Set(ids)] }),
  clear: () => set({ selected: [] }),
}));
