import { useEffect, useState } from 'react';

const STORAGE_KEY = 'haoma-lang';
const read = () => {
  try { return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'ar'; } catch { return 'ar'; }
};

export function useLanguage() {
  const [lang, setLang] = useState(read);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try { localStorage.setItem(STORAGE_KEY, lang); } catch { /* storage unavailable */ }
  }, [lang]);
  return { lang, rtl: lang === 'ar', toggle: () => setLang((l) => (l === 'ar' ? 'en' : 'ar')) };
}
