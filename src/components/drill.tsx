"use client";

import type { ReactNode } from "react";
import { useAtomValue } from "jotai";
import { sessionStatsAtom } from "@/lib/atoms";
import { cn } from "@/lib/utils";
import { Tile } from "./ui/tile";

export type Phase = "idle" | "listening" | "answered";

/** `$ play` / `$ next` and [replay], drawn like ride's `$ sync` button */
export function DrillControls({ phase, onStart, onReplay }: { phase: Phase; onStart: () => void; onReplay: () => void }) {
  return (
    <div className="flex items-center gap-3 text-xs">
      <button
        type="button"
        onClick={onStart}
        disabled={phase === "listening"}
        className="inline-flex h-7 items-center rounded-sm border border-primary px-3 text-primary transition-colors hover:bg-primary hover:text-primary-foreground disabled:cursor-not-allowed disabled:border-border disabled:text-muted-foreground disabled:hover:bg-transparent"
      >
        $ {phase === "idle" ? "play" : "next"}
      </button>
      {phase !== "idle" && (
        <button type="button" onClick={onReplay} className="text-muted-foreground transition-colors hover:text-foreground">
          [replay]
        </button>
      )}
    </div>
  );
}

/** One answer: plain until it's guessed, then right (ok) or wrong (bad, struck through) */
export function Choice({
  label,
  state,
  onClick,
}: {
  label: string;
  state: "open" | "right" | "wrong" | "settled";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={state !== "open"}
      className={cn(
        "rounded-sm border px-2 py-2.5 text-sm transition-colors disabled:cursor-default",
        state === "open" && "bg-background hover:border-primary hover:text-primary",
        state === "right" && "border-ok bg-ok/10 text-ok",
        state === "wrong" && "border-bad/50 text-bad line-through opacity-60",
        state === "settled" && "text-muted-foreground opacity-50",
      )}
    >
      {label}
    </button>
  );
}

/** The line under the answers: a nudge after a miss, the answer once it's found */
export function Feedback({ phase, misses, answer }: { phase: Phase; misses: number; answer: string }) {
  if (phase === "listening" && misses > 0) return <p className="text-xs text-warn">&gt; not quite. listen again and try another.</p>;
  if (phase !== "answered") return null;
  return misses === 0 ? (
    <p className="text-xs text-ok">&gt; correct: {answer}</p>
  ) : (
    <p className="text-xs text-warn">&gt; got it: {answer}</p>
  );
}

/** The whole exercise tile: controls, then the answers once a round has started */
export function DrillTile({
  title,
  info,
  phase,
  onStart,
  onReplay,
  children,
}: {
  title: string;
  info: ReactNode;
  phase: Phase;
  onStart: () => void;
  onReplay: () => void;
  children: ReactNode;
}) {
  return (
    <Tile title={title} info={info} bodyClassName="space-y-4">
      <DrillControls phase={phase} onStart={onStart} onReplay={onReplay} />
      {phase === "idle" ? <p className="text-xs text-muted-foreground">Press $ play to hear the first one.</p> : children}
    </Tile>
  );
}

/** This session's tally, for the header */
export function ScoreLine() {
  const stats = useAtomValue(sessionStatsAtom);
  return (
    <span className="flex gap-3 text-muted-foreground">
      <span>
        <span className="text-ok">{stats.correct}</span> right
      </span>
      <span>
        <span className="text-bad">{stats.incorrect}</span> missed
      </span>
      <span>
        streak <span className="text-primary">{stats.streak}</span>
      </span>
    </span>
  );
}

/** Session tile: the tally as a small table, with accuracy */
export function SessionTile() {
  const stats = useAtomValue(sessionStatsAtom);
  const total = stats.correct + stats.incorrect;
  const rows: { label: string; value: ReactNode; tone?: string }[] = [
    { label: "right", value: stats.correct, tone: "text-ok" },
    { label: "missed", value: stats.incorrect, tone: "text-bad" },
    { label: "accuracy", value: total ? `${Math.round((stats.correct / total) * 100)}%` : "–" },
    { label: "streak", value: stats.streak, tone: "text-primary" },
    { label: "best streak", value: stats.bestStreak },
  ];
  return (
    <Tile title="session" info="This visit's tally. A round counts as right only on the first guess; a miss resets the streak. It starts over when the page reloads.">
      <dl className="grid grid-cols-[1fr_auto] gap-y-1 text-xs">
        {rows.map(({ label, value, tone }) => (
          <div key={label} className="contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className={cn("text-right", tone)}>{value}</dd>
          </div>
        ))}
      </dl>
    </Tile>
  );
}
