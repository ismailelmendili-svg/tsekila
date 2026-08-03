"use client";

import { useMemo } from "react";
import dynamic from "next/dynamic";
import { useTripStore } from "@/lib/store";
import { buildItinerary } from "@/lib/itinerary";
import { formatDistance } from "@/lib/geo";
import { SortControl } from "@/components/sort-control";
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
  const slots = useTripStore((s) => s.slots);
  const preferences = useTripStore((s) => s.preferences);
  const sortMode = useTripStore((s) => s.sortMode);

  const itinerary = useMemo(
    () => buildItinerary(slots, preferences, sortMode),
    [slots, preferences, sortMode],
  );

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
          {itinerary.totalStops} stops · {itinerary.days.length} days ·{" "}
          {formatDistance(itinerary.totalDistanceKm)} on foot
        </div>
        <SortControl className="mt-3" />
      </div>

      <div className="relative mx-4 mb-4 flex-1 overflow-hidden rounded-2xl border border-border shadow-[0_14px_34px_-18px_rgba(0,0,0,0.4)] sm:mx-8">
        <TripMap />
      </div>

      <div className="flex flex-none flex-wrap justify-center gap-2 px-4 pb-4">
        {itinerary.days.map(({ day, distanceKm }) => (
          <span
            key={day.id}
            className="inline-flex items-center gap-1.5 rounded-full bg-card px-2.5 py-1.5 text-[11.5px] font-semibold text-foreground shadow-sm"
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: ACCENT_VARS[day.accent].deep }}
            />
            Day {day.dayNumber} · {formatDistance(distanceKm)}
          </span>
        ))}
      </div>
    </div>
  );
}
