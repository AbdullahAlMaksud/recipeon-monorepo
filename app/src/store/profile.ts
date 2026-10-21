import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type ProfileState = {
  name: string;
  avatarUri: string | null;
  setName: (name: string) => void;
  setAvatarUri: (uri: string | null) => void;
  updateProfile: (data: { name?: string; avatarUri?: string | null }) => void;
  resetProfile: () => void;
};

export const useProfile = create<ProfileState>()(
  persist(
    (set) => ({
      name: '',
      avatarUri: null,
      setName: (name: string) => set({ name: name.trim() }),
      setAvatarUri: (avatarUri: string | null) => set({ avatarUri }),
      updateProfile: (data) =>
        set((state) => ({
          ...state,
          ...(data.name !== undefined ? { name: data.name.trim() } : {}),
          ...(data.avatarUri !== undefined ? { avatarUri: data.avatarUri } : {}),
        })),
      resetProfile: () => set({ name: '', avatarUri: null }),
    }),
    {
      name: 'patil-profile-v1',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
