"use client";

import { useSyncExternalStore } from "react";

/**
 * Hydration-safe `prefers-reduced-motion`.
 *
 * `useSyncExternalStore` starts from the server snapshot (false) during
 * hydration and only then reads the media query, so server HTML and the
 * first client render always agree. Framer's own hook reads `matchMedia`
 * during hydration, which can produce attribute mismatches when the
 * preference is enabled.
 */
const QUERY = "(prefers-reduced-motion: reduce)";

const listeners = new Set<() => void>();
let mediaQuery: MediaQueryList | null = null;
let detach: (() => void) | null = null;

function getMediaQuery() {
  if (typeof window === "undefined") return null;
  if (!mediaQuery) {
    mediaQuery = window.matchMedia(QUERY);
    const notify = () => listeners.forEach((listener) => listener());
    mediaQuery.addEventListener("change", notify);
    detach = () => mediaQuery?.removeEventListener("change", notify);
  }
  return mediaQuery;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  getMediaQuery();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      detach?.();
      detach = null;
      mediaQuery = null;
    }
  };
}

const getSnapshot = () => getMediaQuery()?.matches ?? false;
const getServerSnapshot = () => false;

export function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
