"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Clock3, Footprints, MapPin } from "lucide-react";
import { useTripStore } from "@/lib/store";
import { buildItinerary } from "@/lib/itinerary";
import { formatDistance } from "@/lib/geo";
import { formatMinutes } from "@/lib/duration";
import { ACCENT_VARS } from "@/lib/accent";
import { StopPhoto } from "@/components/stop-photo";
import { SortControl } from "@/components/sort-control";
import { duration, ease } from "@/lib/motion";

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.05 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: duration.base, ease: ease.settle } },
};

export default function ListPage() {
  const slots = useTripStore((s) => s.slots);
  const preferences = useTripStore((s) => s.preferences);
  const sortMode = useTripStore((s) => s.sortMode);
  const setActive = useTripStore((s) => s.setActive);

  const itinerary = useMemo(
    () => buildItinerary(slots, preferences, sortMode),
    [slots, preferences, sortMode],
  );

  return (
    <div className="mx-auto max-w-6xl px-5 pb-6 pt-6 sm:px-8">
      <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        Day by day
      </div>
      <h1 className="font-display text-[26px] leading-tight text-foreground sm:text-[30px]">
        Your agenda
      </h1>
      <div className="mt-1 text-[12.5px] font-medium text-muted-foreground">
        {itinerary.totalStops} stops · {formatDistance(itinerary.totalDistanceKm)} on foot from{" "}
        {itinerary.base.name ?? "your base"}
      </div>

      <SortControl className="mt-4" />

      <motion.div
        initial="hidden"
        animate="show"
        variants={containerVariants}
        className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3"
      >
        {itinerary.days.map(({ day, stops, distanceKm, minutes }) => (
          <motion.div
            key={day.id}
            variants={itemVariants}
            className="rounded-3xl border border-border bg-card p-4"
          >
            <button
              onClick={() => setActive(day.id)}
              className="mb-3 flex w-full items-center justify-between gap-2 text-left"
            >
              <div>
                <div
                  className="text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: ACCENT_VARS[day.accent].deep }}
                >
                  Day {day.dayNumber}
                </div>
                <div className="font-display text-[19px] leading-tight text-foreground">
                  {day.label}
                </div>
                <div className="mt-0.5 flex items-center gap-2.5 text-[11.5px] font-medium text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Footprints size={11} />
                    {formatDistance(distanceKm)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock3 size={11} />
                    {formatMinutes(minutes)}
                  </span>
                </div>
              </div>
              <span
                className="h-3 w-3 flex-none rounded-full"
                style={{ background: ACCENT_VARS[day.accent].deep }}
              />
            </button>

            <div className="flex flex-col gap-2.5">
              {stops.map(({ slotId, stop, legKm, legMinutes, fromBaseKm }, i) => (
                <button
                  key={slotId}
                  onClick={() => setActive(slotId)}
                  className="group flex gap-3 overflow-hidden rounded-2xl border border-border/70 bg-background/50 p-2 text-left transition-colors hover:bg-accent"
                >
                  <StopPhoto
                    stop={stop}
                    sizes="88px"
                    className="h-[74px] w-[74px] flex-none rounded-xl"
                  >
                    <span
                      className="absolute left-1 top-1 flex h-5 w-5 items-center justify-center rounded-full text-[10.5px] font-bold text-white shadow-sm"
                      style={{ background: ACCENT_VARS[day.accent].deep }}
                    >
                      {i + 1}
                    </span>
                  </StopPhoto>

                  <span className="min-w-0 flex-1 py-0.5 pr-1">
                    <span className="block truncate text-[14px] font-semibold text-foreground">
                      {stop.title}
                    </span>
                    <span className="block truncate text-[12px] text-muted-foreground">
                      {stop.kind}
                    </span>
                    <span className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] font-medium text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock3 size={11} />
                        {stop.visit}
                      </span>
                      <span className="flex items-center gap-1">
                        <Footprints size={11} />
                        {formatDistance(legKm)} · {legMinutes}m
                      </span>
                    </span>
                    <span className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-muted-foreground/80">
                      <MapPin size={10} />
                      {formatDistance(fromBaseKm)} from base
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
