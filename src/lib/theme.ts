"use client";

import { useSyncExternalStore } from "react";
import { THEME_KEY as KEY, DARK_QUERY as QUERY } from "./theme-script";

/**
 * Theme preference: "system" follows the OS, "light"/"dark" override it.
 * Stored in localStorage; the inline THEME_SCRIPT applies it before paint and
 * this module keeps it in sync afterwards (toggle, OS changes, other tabs).
 */
export type ThemePref = "system" | "light" | "dark";

function readPref(): ThemePref {
  try {
    const v = localStorage.getItem(KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

function apply(pref: ThemePref) {
  const dark = pref === "dark" || (pref === "system" && window.matchMedia(QUERY).matches);
  document.documentElement.classList.toggle("dark", dark);
}

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function subscribe(cb: () => void) {
  listeners.add(cb);
  // If hydration fails React re-renders <html> from scratch, which drops the
  // class the inline script set; put it back
  apply(readPref());
  const mq = window.matchMedia(QUERY);
  const resync = () => {
    apply(readPref());
    emit();
  };
  mq.addEventListener("change", resync);
  window.addEventListener("storage", resync);
  return () => {
    listeners.delete(cb);
    mq.removeEventListener("change", resync);
    window.removeEventListener("storage", resync);
  };
}

const snapshot = () => `${readPref()}|${document.documentElement.classList.contains("dark") ? "dark" : "light"}`;
const serverSnapshot = () => "system|dark";

export function useTheme(): { pref: ThemePref; resolved: "light" | "dark"; setPref: (p: ThemePref) => void } {
  const [pref, resolved] = useSyncExternalStore(subscribe, snapshot, serverSnapshot).split("|") as [ThemePref, "light" | "dark"];
  const setPref = (p: ThemePref) => {
    try {
      if (p === "system") localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, p);
    } catch {
      // Storage blocked: the choice still applies for this page view
    }
    apply(p);
    emit();
  };
  return { pref, resolved, setPref };
}
