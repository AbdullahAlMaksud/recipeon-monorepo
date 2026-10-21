import AsyncStorage from '@react-native-async-storage/async-storage';
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import bnTranslations from '@/data/locales/bn.json';
import enTranslations from '@/data/locales/en.json';

export type SupportedLanguage = 'bn' | 'en';

export const LANGUAGE_STORAGE_KEY = '@patil_app_language';
export const DEFAULT_LANGUAGE: SupportedLanguage = 'bn';

const resources = {
  bn: { translation: bnTranslations },
  en: { translation: enTranslations },
};

const i18n = createInstance();

i18n.use(initReactI18next).init({
  compatibilityJSON: 'v4',
  resources,
  lng: DEFAULT_LANGUAGE,
  fallbackLng: DEFAULT_LANGUAGE,
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
});

/**
 * Load persisted language preference from AsyncStorage
 */
export async function initializeLanguage(): Promise<SupportedLanguage> {
  try {
    const saved = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved === 'bn' || saved === 'en') {
      if (i18n.language !== saved) {
        await i18n.changeLanguage(saved);
      }
      return saved;
    }
  } catch {
    // Fallback to default language on storage error
  }
  return DEFAULT_LANGUAGE;
}

/**
 * Change the active application language and persist it
 */
export async function setAppLanguage(lang: SupportedLanguage): Promise<void> {
  try {
    await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    await i18n.changeLanguage(lang);
  } catch (err) {
    console.error('Failed to change language:', err);
  }
}

export default i18n;
