"use client";

import { ArrowDownWideNarrow } from "lucide-react";
import { useTripStore } from "@/lib/store";
import { SORT_HINTS, SORT_LABELS } from "@/lib/itinerary";
import type { SortMode } from "@/lib/types";
import { cn } from "@/lib/utils";

const MODES: SortMode[] = ["planned", "nearest"];

/** Segmented control for how stops are ordered — by plan, or by distance. */
export function SortControl({ className }: { className?: string }) {
  const sortMode = useTripStore((s) => s.sortMode);
  const setSortMode = useTripStore((s) => s.setSortMode);

  return (
    <div className={className}>
      <div
        role="radiogroup"
        aria-label="Order stops by"
        className="flex items-center gap-1 rounded-2xl border border-border bg-card p-1"
      >
        <ArrowDownWideNarrow
          size={14}
          className="ml-1.5 mr-0.5 flex-none text-muted-foreground"
          aria-hidden
        />
        {MODES.map((mode) => {
          const active = sortMode === mode;
          return (
            <button
              key={mode}
              role="radio"
              aria-checked={active}
              onClick={() => setSortMode(mode)}
              className={cn(
                "flex-1 rounded-xl px-2.5 py-2 text-[12.5px] font-semibold transition-colors",
                active
                  ? "bg-primary text-primary-foreground shadow-[0_6px_14px_-8px_var(--primary)]"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {SORT_LABELS[mode]}
            </button>
          );
        })}
      </div>
      <p className="mt-1.5 px-1 text-[11.5px] font-medium text-muted-foreground">
        {SORT_HINTS[sortMode]}
      </p>
    </div>
  );
}
