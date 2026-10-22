"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A bento tile drawn like a terminal pane: a lowercase title with a rule running
 * to the right edge, optional actions and a [?] explainer.
 */
export function Tile({
  title,
  info,
  action,
  className,
  bodyClassName,
  children,
}: {
  title?: ReactNode;
  info?: ReactNode;
  action?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children?: ReactNode;
}) {
  return (
    <section
      className={cn(
        "relative flex min-w-0 flex-col rounded-md border bg-card text-card-foreground text-sm",
        className,
      )}
    >
      {(title || action || info) && (
        <header className="flex items-center gap-2 px-4 pt-3 text-xs">
          {/* On narrow screens the title gives way (truncates) so the controls stay in the tile */}
          {title && <h2 className="min-w-0 truncate lowercase text-muted-foreground">{title}</h2>}
          <span className="h-px min-w-3 flex-1 bg-border" aria-hidden />
          {(action || info) && (
            <div className="flex shrink-0 items-center gap-2">
              {action}
              {info && <InfoButton>{info}</InfoButton>}
            </div>
          )}
        </header>
      )}
      <div className={cn("flex-1 px-4 pb-4 pt-3", bodyClassName)}>{children}</div>
    </section>
  );
}

function InfoButton({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  // Any press outside (mouse or touch) or Escape closes it
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  return (
    // Not positioned itself: the note anchors to the tile, so it can never stick out past it
    // (anchored to the button, it ran off-screen from left-column tiles on phones)
    <span ref={ref}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="text-muted-foreground hover:text-foreground transition-colors"
      >
        [?]
      </button>
      {open && (
        <span
          role="note"
          className="absolute right-3 top-9 z-20 block w-72 max-w-[calc(100%-1.5rem)] rounded-md border bg-popover p-3 text-xs leading-relaxed text-popover-foreground shadow-md"
        >
          {children}
        </span>
      )}
    </span>
  );
}
