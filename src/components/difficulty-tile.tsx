"use client";

import { useAtom } from "jotai";
import { difficultyAtom, type Difficulty } from "@/lib/atoms";
import { cn } from "@/lib/utils";
import { Tile } from "./ui/tile";

const LEVELS: { value: Difficulty; about: string }[] = [
  { value: "beginner", about: "unison up to the perfect 5th" },
  { value: "intermediate", about: "up to the major 7th" },
  { value: "advanced", about: "all 13, through the octave" },
];

/** Which intervals the interval drill asks about, as a terminal radio list */
export function DifficultyTile() {
  const [difficulty, setDifficulty] = useAtom(difficultyAtom);
  return (
    <Tile title="difficulty" info="Sets which intervals the interval drill plays and offers as answers. Note ID always uses all 12 notes.">
      <ul className="space-y-1 text-xs" role="radiogroup" aria-label="Difficulty">
        {LEVELS.map(({ value, about }) => {
          const on = difficulty === value;
          return (
            <li key={value}>
              <button
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setDifficulty(value)}
                className="group flex w-full items-baseline gap-2 text-left"
              >
                <span className={cn("shrink-0 whitespace-pre", on ? "text-primary" : "text-muted-foreground")}>[{on ? "x" : " "}]</span>
                <span className={cn("w-[12ch] shrink-0", on ? "text-foreground" : "text-muted-foreground group-hover:text-foreground")}>{value}</span>
                <span className="text-muted-foreground">{about}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </Tile>
  );
}
