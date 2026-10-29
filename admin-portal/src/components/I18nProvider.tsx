'use client';

import { useEffect, type ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/lib/i18n';

export function I18nProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const updateDocumentLanguage = (language: string) => {
      document.documentElement.lang = language === 'bn' ? 'bn' : 'en';
    };
    i18n.on('languageChanged', updateDocumentLanguage);
    updateDocumentLanguage(i18n.resolvedLanguage || i18n.language || 'en');

    const savedLanguage = window.localStorage.getItem('recipeon-language');
    if (savedLanguage === 'en' || savedLanguage === 'bn') {
      void i18n.changeLanguage(savedLanguage);
    }

    return () => i18n.off('languageChanged', updateDocumentLanguage);
  }, []);

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
