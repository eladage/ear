import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { cn } from "../lib/utils";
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
  return (
    <header className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-dashed pb-3 text-xs">
      <AppSwitcher current="ear" />
      <nav className="flex gap-3">
        {NAV.map((n) => (
          <NavLink
            key={n.href}
            to={n.href}
            end={n.href === "/"}
            className={({ isActive }) => cn("transition-colors", isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
          >
            {({ isActive }) => <>[{isActive ? <span className="text-primary">{n.label}</span> : n.label}]</>}
          </NavLink>
        ))}
      </nav>
      <div className="ml-auto flex flex-wrap items-center justify-end gap-x-4 gap-y-1">
        {children}
        <VolumeControl />
        <ThemeToggle />
      </div>
    </header>
  );
}
