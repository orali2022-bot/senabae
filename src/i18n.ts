export const locales = ['en', 'ar'] as const;
export const defaultLocale = 'en' as const;

export const localeConfigs = {
  en: {
    dir: 'ltr',
    name: 'English',
    nativeName: 'English',
  },
  ar: {
    dir: 'rtl',
    name: 'Arabic',
    nativeName: 'العربية',
  },
};
