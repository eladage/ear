"use client";

import { useAtom } from "jotai";
import { useRef } from "react";
import { volumeAtom } from "@/lib/atoms";
import { setVolume } from "@/lib/audio";

/** `vol` slider with the level beside it; [mute] toggles back to the last level */
export function VolumeControl() {
  const [volume, setVolumeAtom] = useAtom(volumeAtom);
  const lastHeard = useRef(volume || 0.8);

  function set(v: number) {
    if (v > 0) lastHeard.current = v;
    setVolumeAtom(v);
    setVolume(v);
  }

  return (
    <span className="flex items-center gap-2 text-muted-foreground">
      <button
        type="button"
        onClick={() => set(volume === 0 ? lastHeard.current : 0)}
        className="hover:text-foreground transition-colors"
        title={volume === 0 ? "Unmute" : "Mute"}
      >
        [{volume === 0 ? <span className="text-bad">muted</span> : "vol"}]
      </button>
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={volume}
        onChange={(e) => set(parseFloat(e.target.value))}
        className="h-1 w-20 cursor-pointer accent-clay"
        aria-label="Volume"
      />
      <span className="w-[4ch] text-right">{Math.round(volume * 100)}%</span>
    </span>
  );
}
