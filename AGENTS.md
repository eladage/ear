# ear

Ear training: hear two notes and name the interval, or one note and name it. Same stack and look as `../ride` and `../eat`: Next 16 (App Router), React 19, Tailwind 4, base-ui. Monospace "terminal bento" UI: lowercase titles, `[bracket]` controls, tokens in `src/app/globals.css` (copied from eat; keep them in step).

## Layout

- `src/app/`: one route per exercise (`/`, `/intervals`, `/notes`), each rendering a client component from `src/components/`.
- `src/lib/audio.ts`: everything that makes sound. Tone.js is loaded on the first play (it needs the browser's AudioContext), so never import `tone` anywhere else.
- `src/lib/atoms.ts`: session state (jotai): difficulty, volume and the tally. In memory only, so it starts over on reload.
- `src/components/drill.tsx`: the pieces both drills share (controls, answer buttons, feedback, the session tile).
- `src/components/app-header.tsx`, `app-switcher.tsx`, `theme-toggle.tsx`, `ui/tile.tsx`, `src/lib/theme*.ts`: the shell shared by every zone.
- `scripts/service/`: the launchd service on 3004 (dev on 3104), deployed from `~/dev/.ear-prod` when `main` moves.
- `src/lib/base-path.ts`: the app is served under `/ear` as a zone of `~/dev/hub`. `../hub/AGENTS.md` has the rules every zone follows (`withBase()`, links between apps, shared storage, the shell copied from eat).
