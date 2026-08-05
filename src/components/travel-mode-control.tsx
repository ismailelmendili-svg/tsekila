"use client";

import { Bus, Car, Footprints } from "lucide-react";
import { useTripStore } from "@/lib/store";
import { TRAVEL_HINTS, TRAVEL_LABELS, TRAVEL_MODES, isRoutableMode } from "@/lib/routing";
import type { TravelMode } from "@/lib/types";
import { cn } from "@/lib/utils";

const ICONS: Record<TravelMode, typeof Footprints> = {
  walking: Footprints,
  driving: Car,
  transit: Bus,
};

/**
 * How to get between stops. Walking is the default and the only one the medina
 * really allows; transit is present and selectable so the wiring is real, but
 * it routes to nothing until there is a provider behind it — the hint says so
 * rather than leaving a dead control.
 */
export function TravelModeControl({ className }: { className?: string }) {
  const travelMode = useTripStore((s) => s.travelMode);
  const setTravelMode = useTripStore((s) => s.setTravelMode);

  return (
    <div className={className}>
      <div
        role="radiogroup"
        aria-label="Travel between stops by"
        className="flex items-center gap-1 rounded-2xl border border-border bg-card p-1"
      >
        {TRAVEL_MODES.map((mode) => {
          const active = travelMode === mode;
          const Icon = ICONS[mode];
          return (
            <button
              key={mode}
              role="radio"
              aria-checked={active}
              onClick={() => setTravelMode(mode)}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[12.5px] font-semibold transition-colors",
                active
                  ? "bg-primary text-primary-foreground shadow-[0_6px_14px_-8px_var(--primary)]"
                  : "text-muted-foreground hover:text-foreground",
                !isRoutableMode(mode) && !active && "opacity-70",
              )}
            >
              <Icon size={14} />
              {TRAVEL_LABELS[mode]}
            </button>
          );
        })}
      </div>
      <p className="mt-1.5 px-1 text-[11.5px] font-medium text-muted-foreground">
        {TRAVEL_HINTS[travelMode]}
      </p>
    </div>
  );
}
