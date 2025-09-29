import { useState, useEffect } from 'react';
import { useSiteTexts } from './useSiteTexts';

type Language = 'he' | 'en';

const useTranslations = () => {
  const [language, setLanguage] = useState<Language>('he');
  const { texts, loading, getText } = useSiteTexts();

  const t = (key: string, fallback?: string): string => {
    if (loading) return fallback || key;
    
    const value = getText(key, language);
    return value !== key ? value : (fallback || key);
  };

  const switchLanguage = (newLang: Language) => {
    setLanguage(newLang);
  };

  return {
    language,
    loading,
    t,
    switchLanguage
  };
};

export default useTranslations;