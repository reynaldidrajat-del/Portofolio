"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { Locale } from "./data";

type LanguageContextValue = {
  locale: Locale;
  setLocale: (l: Locale) => void;
  toggle: () => void;
};

const LanguageContext = createContext<LanguageContextValue>({
  locale: "en",
  setLocale: () => {},
  toggle: () => {},
});

const STORAGE_KEY = "rd-portfolio-locale";

/* ------------------------------------------------------------------ *
 * Locale store
 * A tiny external store keeps the choice in sync with localStorage
 * without setState-in-effect, and gives the server a deterministic
 * "en" snapshot so hydration stays clean.
 * ------------------------------------------------------------------ */

const listeners = new Set<() => void>();
let cached: Locale | null = null;

function detectLocale(): Locale {
  if (typeof window === "undefined") return "en";
  if (cached) return cached;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "id") {
      cached = saved;
    } else {
      cached = navigator.language?.startsWith("id") ? "id" : "en";
    }
  } catch {
    cached = "en";
  }
  return cached;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function writeLocale(locale: Locale) {
  cached = locale;
  try {
    window.localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    /* ignore */
  }
  listeners.forEach((listener) => listener());
}

function serverSnapshot(): Locale {
  return "en";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(subscribe, detectLocale, serverSnapshot);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((l: Locale) => writeLocale(l), []);
  const toggle = useCallback(
    () => writeLocale(detectLocale() === "en" ? "id" : "en"),
    []
  );

  const value = useMemo(
    () => ({ locale, setLocale, toggle }),
    [locale, setLocale, toggle]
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

/** Helper: pick localized string */
export function useT() {
  const { locale } = useLanguage();
  return function t<T>(obj: { en: T; id: T }): T {
    return obj[locale];
  };
}
