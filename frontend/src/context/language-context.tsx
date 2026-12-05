"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type AppLanguage = "en" | "bn";

type LanguageContextValue = {
  lang: AppLanguage;
  setLanguage: (next: AppLanguage) => void;
  toggleLanguage: () => AppLanguage;
  t: (enText: string, bnText: string) => string;
};

const LANG_STORAGE_KEY = "shebasetu_lang";

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLanguage: () => {},
  toggleLanguage: () => "en",
  t: (enText) => enText,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<AppLanguage>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === "bn" || saved === "en") {
        setLang(saved);
      }
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }, []);

  const setLanguage = useCallback((next: AppLanguage) => {
    setLang(next);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
      document.documentElement.lang = next === "bn" ? "bn" : "en";
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleLanguage = useCallback((): AppLanguage => {
    const next: AppLanguage = lang === "en" ? "bn" : "en";
    setLanguage(next);
    return next;
  }, [lang, setLanguage]);

  const t = useCallback(
    (enText: string, bnText: string) => (lang === "bn" ? bnText : enText),
    [lang]
  );

  const value = useMemo(
    () => ({ lang, setLanguage, toggleLanguage, t }),
    [lang, setLanguage, toggleLanguage, t]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
