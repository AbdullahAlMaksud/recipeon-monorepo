import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform, StatusBar as RNStatusBar } from 'react-native';
import { setStatusBarStyle } from 'expo-status-bar';
import { UnistylesRuntime } from 'react-native-unistyles';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type ThemePreference = 'system' | 'light' | 'dark';

export type FontPresetKey = 'hind' | 'anek' | 'baloo' | 'serif' | 'mina';

export interface FontPreset {
  id: FontPresetKey;
  nameBn: string;
  nameEn: string;
  tagBn: string;
  tagEn: string;
  sample: string;
  fonts: {
    regular: string;
    medium: string;
    semibold: string;
    bold: string;
  };
}

export const FONT_PRESETS: Record<FontPresetKey, FontPreset> = {
  hind: {
    id: 'hind',
    nameBn: 'হিন্দ শিলিগুড়ি',
    nameEn: 'Hind Siliguri',
    tagBn: 'ডিফল্ট · পরিচ্ছন্ন ও সুস্পষ্ট',
    tagEn: 'Default · Clean & Balanced',
    sample: 'আপনার উপকরণ, রেসিপি পাতিলের।',
    fonts: {
      regular: 'HindSiliguri_400Regular',
      medium: 'HindSiliguri_500Medium',
      semibold: 'HindSiliguri_600SemiBold',
      bold: 'HindSiliguri_700Bold',
    },
  },
  anek: {
    id: 'anek',
    nameBn: 'অনেক বাংলা',
    nameEn: 'Anek Bangla',
    tagBn: 'আধুনিক · মার্জিত সান্স',
    tagEn: 'Modern · Stylish Sans',
    sample: 'আপনার উপকরণ, রেসিপি পাতিলের।',
    fonts: {
      regular: 'AnekBangla_400Regular',
      medium: 'AnekBangla_500Medium',
      semibold: 'AnekBangla_600SemiBold',
      bold: 'AnekBangla_700Bold',
    },
  },
  baloo: {
    id: 'baloo',
    nameBn: 'বালু দা ২',
    nameEn: 'Baloo Da 2',
    tagBn: 'নরম · রাউন্ডেড ও ফ্রেন্ডলি',
    tagEn: 'Friendly · Soft Rounded',
    sample: 'আপনার উপকরণ, রেসিপি পাতিলের।',
    fonts: {
      regular: 'BalooDa2_400Regular',
      medium: 'BalooDa2_500Medium',
      semibold: 'BalooDa2_600SemiBold',
      bold: 'BalooDa2_700Bold',
    },
  },
  serif: {
    id: 'serif',
    nameBn: 'নোটো সেরিফ বাংলা',
    nameEn: 'Noto Serif Bengali',
    tagBn: 'ক্লাসিক · সাহিত্যের আমেজ',
    tagEn: 'Classic · Traditional Serif',
    sample: 'আপনার উপকরণ, রেসিপি পাতিলের।',
    fonts: {
      regular: 'NotoSerifBengali_400Regular',
      medium: 'NotoSerifBengali_500Medium',
      semibold: 'NotoSerifBengali_600SemiBold',
      bold: 'NotoSerifBengali_700Bold',
    },
  },
  mina: {
    id: 'mina',
    nameBn: 'মীনা',
    nameEn: 'Mina',
    tagBn: 'জ্যামিতিক · স্পষ্ট ও অনন্য',
    tagEn: 'Geometric · Distinct Headline',
    sample: 'আপনার উপকরণ, রেসিপি পাতিলের।',
    fonts: {
      regular: 'Mina_400Regular',
      medium: 'Mina_400Regular',
      semibold: 'Mina_700Bold',
      bold: 'Mina_700Bold',
    },
  },
};

export const applyThemePreference = (pref: ThemePreference) => {
  try {
    if (pref === 'system') {
      UnistylesRuntime.setAdaptiveThemes(true);
    } else {
      UnistylesRuntime.setAdaptiveThemes(false);
      UnistylesRuntime.setTheme(pref);
    }
    const currentTheme = UnistylesRuntime.getTheme();
    UnistylesRuntime.setRootViewBackgroundColor(currentTheme.colors.background);

    // Instantly update status bar for both Android and iOS
    const isDark = currentTheme.isDark;
    setStatusBarStyle(isDark ? 'light' : 'dark');
    RNStatusBar.setBarStyle(isDark ? 'light-content' : 'dark-content', true);
    if (Platform.OS === 'android' && 'setBackgroundColor' in RNStatusBar) {
      (RNStatusBar as any).setBackgroundColor(currentTheme.colors.background, true);
    }
  } catch (err) {
    console.error('Error applying theme preference:', err);
  }
};

export const applyFontPreset = (fontKey: FontPresetKey) => {
  try {
    const preset = FONT_PRESETS[fontKey] ?? FONT_PRESETS.hind;
    UnistylesRuntime.updateTheme('light', (oldTheme) => ({
      ...oldTheme,
      fonts: {
        ...oldTheme.fonts,
        ...preset.fonts,
      },
    }));
    UnistylesRuntime.updateTheme('dark', (oldTheme) => ({
      ...oldTheme,
      fonts: {
        ...oldTheme.fonts,
        ...preset.fonts,
      },
    }));
  } catch (err) {
    console.error('Error applying font preset:', err);
  }
};

interface SettingsState {
  themePreference: ThemePreference;
  fontPreset: FontPresetKey;
  setThemePreference: (pref: ThemePreference) => void;
  setFontPreset: (font: FontPresetKey) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      themePreference: 'system',
      fontPreset: 'hind',
      setThemePreference: (pref) => {
        applyThemePreference(pref);
        set({ themePreference: pref });
      },
      setFontPreset: (font) => {
        applyFontPreset(font);
        set({ fontPreset: font });
      },
    }),
    {
      name: 'patil-settings-v1',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        if (state) {
          applyThemePreference(state.themePreference);
          applyFontPreset(state.fontPreset);
        }
      },
    },
  ),
);
