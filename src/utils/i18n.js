import { getLocales } from 'expo-localization';

const translations = {
  ko: {
    // Korean translations (default)
  },
  en: {
    // English translations
  },
};

export function getDeviceLocale() {
  const locales = getLocales();
  return locales[0]?.languageCode ?? 'ko';
}

export function t(key) {
  const locale = getDeviceLocale();
  return translations[locale]?.[key] ?? translations.ko[key] ?? key;
}
