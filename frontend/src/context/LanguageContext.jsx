import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import en from '../locales/en.json';
import ar from '../locales/ar.json';

const LOCALES = { en, ar };
const LanguageContext = createContext(null);

// Set to true to enable EN/AR switching and persisted language preference.
const ENABLE_MULTI_LANG = true;

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    if (!ENABLE_MULTI_LANG) return 'en';
    try {
      const saved = localStorage.getItem('yas_lang');
      return saved === 'ar' ? 'ar' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('yas_lang', lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const toggleLang = () => setLang((prev) => (prev === 'en' ? 'ar' : 'en'));

  const value = useMemo(() => {
    const messages = LOCALES[lang] || en;
    const t = (path, fallback = '') => {
      const keys = path.split('.');
      let cur = messages;
      for (const k of keys) {
        if (cur && Object.prototype.hasOwnProperty.call(cur, k)) {
          cur = cur[k];
        } else {
          return fallback || path;
        }
      }
      return cur;
    };
    return { lang, setLang, toggleLang, messages, t, isRTL: lang === 'ar' };
  }, [lang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
