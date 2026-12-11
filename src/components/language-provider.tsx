"use client";

import * as React from "react";
import { Locale, TRANSLATIONS } from "@/lib/i18n";

const STORAGE_KEY = "jobs-board-locale";
const LOCALE_EVENT = "jobs-board-locale-change";

interface LanguageContextValue {
  locale: Locale;
  dir: "ltr" | "rtl";
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: (typeof TRANSLATIONS)[Locale];
}

const LanguageContext = React.createContext<LanguageContextValue | undefined>(undefined);

function getLocaleSnapshot(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "ar" || saved === "en") return saved;
  } catch {
    // ignore storage access issues
  }
  return "en";
}

function getServerSnapshot(): Locale {
  return "en";
}

function subscribe(callback: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(LOCALE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(LOCALE_EVENT, callback);
  };
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const locale = React.useSyncExternalStore(subscribe, getLocaleSnapshot, getServerSnapshot);

  React.useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
  }, [locale]);

  const setLocale = React.useCallback((next: Locale) => {
    try {
      localStorage.setItem(STORAGE_KEY, next);
      window.dispatchEvent(new Event(LOCALE_EVENT));
    } catch {
      // ignore storage access issues
    }
  }, []);

  const toggleLocale = React.useCallback(() => {
    setLocale(getLocaleSnapshot() === "en" ? "ar" : "en");
  }, [setLocale]);

  const value = React.useMemo<LanguageContextValue>(
    () => ({
      locale,
      dir: locale === "ar" ? "rtl" : "ltr",
      setLocale,
      toggleLocale,
      t: TRANSLATIONS[locale]
    }),
    [locale, setLocale, toggleLocale]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = React.useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
