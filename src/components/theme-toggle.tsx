"use client";

import { useTheme, type ThemePref } from "@/lib/theme";

const NEXT: Record<ThemePref, ThemePref> = { system: "light", light: "dark", dark: "system" };
const LABEL: Record<ThemePref, string> = { system: "sys", light: "light", dark: "dark" };

/** Cycles system → light → dark; the choice is remembered per browser */
export function ThemeToggle() {
  const { pref, setPref } = useTheme();
  return (
    <button
      type="button"
      onClick={() => setPref(NEXT[pref])}
      className="text-xs text-muted-foreground hover:text-foreground transition-colors"
      title={`Theme: ${pref} (click for ${NEXT[pref]})`}
      suppressHydrationWarning
    >
      [{LABEL[pref]}]
    </button>
  );
}
