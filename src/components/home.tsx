"use client";

import Link from "next/link";
import { AppHeader } from "@/components/app-header";
import { DifficultyTile } from "@/components/difficulty-tile";
import { ScoreLine, SessionTile } from "@/components/drill";
import { Tile } from "@/components/ui/tile";

const EXERCISES = [
  { to: "/intervals", label: "intervals", about: "two notes, one after the other: name the gap" },
  { to: "/notes", label: "notes", about: "one note: name it" },
];

export default function Home() {
  return (
    <>
      <AppHeader>
        <ScoreLine />
      </AppHeader>
      <div className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-4">
          <Tile title="exercises" info="Brute force interval training, until you don't suck.">
            <ul className="space-y-2">
              {EXERCISES.map(({ to, label, about }) => (
                <li key={to}>
                  <Link href={to} className="group flex items-baseline gap-3 rounded-sm px-2 py-2 -mx-2 transition-colors hover:bg-muted">
                    <span className="text-primary">$</span>
                    <span className="w-[10ch] shrink-0 group-hover:text-primary">{label}</span>
                    <span className="text-xs text-muted-foreground">{about}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Tile>
          <DifficultyTile />
        </div>
        <SessionTile />
      </div>
    </>
  );
}
