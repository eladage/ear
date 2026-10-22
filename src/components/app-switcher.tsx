"use client";

import { useState } from "react";
import { Menu } from "@base-ui/react/menu";
import { cn } from "@/lib/utils";

type Zone = { name: string; about: string };

/** Used until the hub answers, and when this app runs on its own without it */
const FALLBACK: Zone[] = [
  { name: "ride", about: "training, fitness, rides" },
  { name: "eat", about: "groceries, recipes, orders" },
  { name: "ear", about: "intervals, notes" },
];

let loaded: Zone[] | null = null;

/**
 * The brand, `~/<app> $`, opens `ls ~`: the hub and every app on this origin, from the hub's
 * /api/zones (not withBase: it's the hub's, not this app's). Each app is its own Next app, so
 * these are plain links and moving to one is a full page load.
 */
export function AppSwitcher({ current }: { current: string }) {
  const [zones, setZones] = useState<Zone[]>(loaded ?? FALLBACK);

  function load(open: boolean) {
    if (!open || loaded) return;
    fetch("/api/zones")
      .then((r) => (r.ok ? r.json() : null))
      .then((z: Zone[] | null) => {
        if (z?.length) setZones((loaded = z));
      })
      .catch(() => {});
  }

  return (
    <Menu.Root onOpenChange={load}>
      <Menu.Trigger
        className="rounded-sm text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring data-popup-open:[&>.brand]:underline"
        title="switch app"
      >
        <span className="brand text-primary underline-offset-4">~/{current}</span>
        <span className="text-muted-foreground"> $</span>
        <span className="cursor-blink ml-1 inline-block h-3.5 w-[7px] translate-y-0.5 bg-clay" aria-hidden />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner side="bottom" align="start" sideOffset={6} className="z-50 outline-none">
          <Menu.Popup className="min-w-60 rounded-md border bg-popover p-1 font-mono text-xs text-popover-foreground shadow-md outline-none">
            <div className="px-2 pt-1 pb-1.5 text-muted-foreground">
              <span className="text-primary">~</span> $ ls
            </div>
            <Row href="/" name="~" about="all apps" />
            {zones.map((z) => (
              <Row key={z.name} href={`/${z.name}`} name={`${z.name}/`} about={z.about} active={z.name === current} />
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

function Row({ href, name, about, active = false }: { href: string; name: string; about: string; active?: boolean }) {
  return (
    <Menu.LinkItem
      href={href}
      aria-current={active ? "page" : undefined}
      className="grid cursor-pointer grid-cols-[1ch_6rem_1fr] items-baseline gap-x-2 rounded-sm px-2 py-1 outline-none data-highlighted:bg-muted"
    >
      <span className="text-primary">{active ? ">" : ""}</span>
      <span className={cn("font-semibold", active ? "text-primary" : "text-foreground")}>{name}</span>
      <span className="text-muted-foreground">{about}</span>
    </Menu.LinkItem>
  );
}
