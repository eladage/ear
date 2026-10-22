"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { AppSwitcher } from "./app-switcher";
import { ThemeToggle } from "./theme-toggle";
import { VolumeControl } from "./volume-control";

const NAV = [
  { href: "/", label: "home" },
  { href: "/intervals", label: "intervals" },
  { href: "/notes", label: "notes" },
];

/** Shared top bar, styled like a shell prompt: brand, nav, any page-specific bits, volume and the theme toggle */
export function AppHeader({ children }: { children?: ReactNode }) {
  const path = usePathname();
  return (
    <header className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-dashed pb-3 text-xs">
      <AppSwitcher current="ear" />
      <nav className="flex gap-3">
        {NAV.map((n) => {
          const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
          return (
            <Link
              key={n.href}
              href={n.href}
              aria-current={active ? "page" : undefined}
              className={cn("transition-colors", active ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
            >
              [{active ? <span className="text-primary">{n.label}</span> : n.label}]
            </Link>
          );
        })}
      </nav>
      <div className="ml-auto flex flex-wrap items-center justify-end gap-x-4 gap-y-1">
        {children}
        <VolumeControl />
        <ThemeToggle />
      </div>
    </header>
  );
}
