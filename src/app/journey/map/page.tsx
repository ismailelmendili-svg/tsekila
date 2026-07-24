"use client";

import dynamic from "next/dynamic";
import { DAYS } from "@/lib/data/trip";
import { ACCENT_VARS } from "@/lib/accent";

const TripMap = dynamic(() => import("@/components/trip-map").then((m) => m.TripMap), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
      Loading map…
    </div>
  ),
});

export default function MapPage() {
  return (
    <div className="mx-auto flex h-full max-w-3xl flex-col">
      <div className="flex-none px-5 pb-3 pt-6 sm:px-8">
        <div className="mb-0.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Journey map
        </div>
        <h1 className="font-display text-[26px] leading-tight text-foreground sm:text-[30px]">
          Marrakech, mapped
        </h1>
        <div className="mt-1 text-[12.5px] font-medium text-muted-foreground">
          9 stops · 3 days · tap a pin
        </div>
      </div>

      <div className="relative mx-4 mb-4 flex-1 overflow-hidden rounded-2xl border border-border shadow-[0_14px_34px_-18px_rgba(0,0,0,0.4)] sm:mx-8">
        <TripMap />
      </div>

      <div className="flex flex-none flex-wrap justify-center gap-2 px-4 pb-4">
        {DAYS.map((d) => (
          <span
            key={d.id}
            className="inline-flex items-center gap-1.5 rounded-full bg-card px-2.5 py-1.5 text-[11.5px] font-semibold text-foreground shadow-sm"
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: ACCENT_VARS[d.accent].deep }}
            />
            Day {d.dayNumber} · {d.label.split(" & ")[0]}
          </span>
        ))}
      </div>
    </div>
  );
}
