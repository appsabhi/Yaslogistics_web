import { createContext, useContext, useEffect, useState } from 'react';

const LanguageContext = createContext(null);

// Set to true to restore EN/AR switching and saved language preference.
const ENABLE_MULTI_LANG = false;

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

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
