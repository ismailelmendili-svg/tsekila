"use client";

import { useItinerary } from "@/lib/use-itinerary";
import { formatDistance } from "@/lib/geo";
import { SortControl } from "@/components/sort-control";
import { TravelModeControl } from "@/components/travel-mode-control";
import { ItineraryBoard } from "@/components/itinerary-board";

export default function ListPage() {
  const itinerary = useItinerary();
  const measured = itinerary.days.every((d) => d.measured);

  return (
    <div className="mx-auto max-w-6xl px-5 pb-6 pt-6 sm:px-8">
      <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        Day by day
      </div>
      <h1 className="font-display text-[26px] leading-tight text-foreground sm:text-[30px]">
        Your agenda
      </h1>
      <div className="mt-1 text-[12.5px] font-medium text-muted-foreground">
        {itinerary.totalStops} stops · {measured ? "" : "~"}
        {formatDistance(itinerary.totalDistanceKm)} from{" "}
        {itinerary.base.name ?? "your base"} · drag to rearrange
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SortControl />
        <TravelModeControl />
      </div>

      <div className="mt-5">
        <ItineraryBoard />
      </div>
    </div>
  );
}
