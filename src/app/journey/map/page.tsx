"use client";

import dynamic from "next/dynamic";
import { useItinerary } from "@/lib/use-itinerary";
import { formatDistance } from "@/lib/geo";
import { SortControl } from "@/components/sort-control";
import { TravelModeControl } from "@/components/travel-mode-control";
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
  const itinerary = useItinerary();
  const measured = itinerary.days.every((d) => d.measured);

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
          {measured ? "" : "~"}
          {formatDistance(itinerary.totalDistanceKm)}
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SortControl />
          <TravelModeControl />
        </div>
      </div>

      <div className="relative mx-4 mb-4 flex-1 overflow-hidden rounded-2xl border border-border shadow-[0_14px_34px_-18px_rgba(0,0,0,0.4)] sm:mx-8">
        <TripMap />
      </div>

      <div className="flex flex-none flex-wrap justify-center gap-2 px-4 pb-4">
        {itinerary.days.map((plan) => (
          <span
            key={plan.day.id}
            className="inline-flex items-center gap-1.5 rounded-full bg-card px-2.5 py-1.5 text-[11.5px] font-semibold text-foreground shadow-sm"
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: ACCENT_VARS[plan.day.accent].deep }}
            />
            Day {plan.day.dayNumber} · {plan.measured ? "" : "~"}
            {formatDistance(plan.distanceKm)}
            {plan.routeStatus === "loading" && (
              <span className="animate-pulse font-medium text-muted-foreground">·routing</span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
