"use client";

import { useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Map as MapIcon } from "lucide-react";
import { useTripStore } from "@/lib/store";
import { buildItinerary } from "@/lib/itinerary";
import { computeTreeLayout } from "@/lib/layout";
import { formatDistance } from "@/lib/geo";
import { tripBadges } from "@/lib/badges";
import { ACCENT_VARS } from "@/lib/accent";
import { duration, ease } from "@/lib/motion";

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
};
const itemVariants = {
  hidden: { opacity: 0, scale: 0.82, y: 10 },
  show: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: duration.base, ease: ease.settle },
  },
};
const pathVariants = {
  hidden: { pathLength: 0, opacity: 0 },
  show: {
    pathLength: 1,
    opacity: 0.55,
    transition: { duration: duration.slow, ease: ease.outExpo },
  },
};

export default function TreePage() {
  const slots = useTripStore((s) => s.slots);
  const preferences = useTripStore((s) => s.preferences);
  const sortMode = useTripStore((s) => s.sortMode);
  const setActive = useTripStore((s) => s.setActive);

  const itinerary = useMemo(
    () => buildItinerary(slots, preferences, sortMode),
    [slots, preferences, sortMode],
  );

  // The tree grows from whatever the itinerary currently is, so trimming days
  // or reordering by distance reshapes it rather than desyncing from the list.
  const days = useMemo(() => itinerary.days.map((d) => d.day), [itinerary]);
  const stopBySlotId = useMemo(
    () =>
      Object.fromEntries(
        itinerary.days.flatMap((d) => d.stops.map((s) => [s.slotId, s.stop])),
      ),
    [itinerary],
  );

  const layout = useMemo(() => {
    const slotIdsByDay = Object.fromEntries(
      itinerary.days.map((d) => [d.day.id, d.stops.map((s) => s.slotId)]),
    );
    return computeTreeLayout(days, slotIdsByDay);
  }, [itinerary, days]);

  const badges = tripBadges(preferences);

  const rootLinks = layout.links.filter((l) => l.id.startsWith("root-"));
  const leafLinks = layout.links.filter((l) => !l.id.startsWith("root-"));

  function open(id: string) {
    setActive(id);
  }

  return (
    <div className="mx-auto flex h-full max-w-3xl flex-col">
      {/* header */}
      <div className="flex-none px-5 pb-1 pt-6 sm:px-8">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Tailored itinerary
            </div>
            <h1 className="font-display text-[26px] leading-tight text-foreground sm:text-[30px]">
              Your Marrakech Journey
            </h1>
            <div className="mt-1 text-[12.5px] font-medium text-muted-foreground">
              {itinerary.days.length} days · {itinerary.totalStops} stops ·{" "}
              {formatDistance(itinerary.totalDistanceKm)} on foot
            </div>
          </div>
          <Link
            href="/journey/map"
            className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-majorelle/10 text-majorelle-deep transition-colors hover:bg-majorelle/20 dark:text-majorelle"
            aria-label="Open map"
          >
            <MapIcon size={18} />
          </Link>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {badges.map((b) => (
            <span
              key={b.label}
              className="rounded-full px-2.5 py-1 text-[11.5px] font-semibold"
              style={{
                color: ACCENT_VARS[b.accent].deep,
                background: `color-mix(in oklab, ${ACCENT_VARS[b.accent].deep} 14%, transparent)`,
              }}
            >
              {b.label}
            </span>
          ))}
        </div>
      </div>

      {/* tree canvas */}
      <div className="relative mt-3 flex-1 overflow-hidden rounded-t-3xl border-t border-border/60 bg-gradient-to-b from-majorelle/[0.04] to-transparent">
        <div
          className="pointer-events-none absolute inset-0 text-primary/[0.05] zellige-field"
          aria-hidden
        />
        <div className="no-scrollbar relative h-full w-full overflow-auto">
        <div
          className="relative mx-auto"
          style={{ width: layout.width, height: layout.height + 32, minWidth: layout.width }}
        >
          <svg
            width={layout.width}
            height={layout.height}
            className="pointer-events-none absolute inset-0"
          >
            <motion.g initial="hidden" animate="show" variants={containerVariants}>
              {rootLinks.map((l) => {
                const dayId = l.id.split("-")[1];
                const accent = days.find((d) => d.id === dayId)!.accent;
                return (
                  <motion.path
                    key={l.id}
                    d={l.d}
                    fill="none"
                    stroke={ACCENT_VARS[accent].deep}
                    strokeWidth={l.strokeWidth}
                    strokeLinecap="round"
                    variants={pathVariants}
                  />
                );
              })}
              {leafLinks.map((l) => {
                const dayId = l.id.split("-")[0];
                const accent = days.find((d) => d.id === dayId)!.accent;
                return (
                  <motion.path
                    key={l.id}
                    d={l.d}
                    fill="none"
                    stroke={ACCENT_VARS[accent].deep}
                    strokeWidth={l.strokeWidth}
                    strokeLinecap="round"
                    variants={pathVariants}
                  />
                );
              })}
            </motion.g>
          </svg>

          <motion.div initial="hidden" animate="show" variants={containerVariants}>
            {/* root */}
            <div
              className="absolute z-[3]"
              style={{ left: layout.root.x, top: layout.root.y, transform: "translate(-50%,-50%)" }}
            >
              <motion.button
                variants={itemVariants}
                onClick={() => open("root")}
                className="flex items-center gap-2.5 whitespace-nowrap rounded-[18px] bg-primary px-5 py-3.5 shadow-[0_14px_30px_-12px_var(--primary)]"
              >
                <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                  <g stroke="var(--saffron)" strokeWidth="1.4">
                    <rect x="4" y="4" width="12" height="12" />
                    <rect x="4" y="4" width="12" height="12" transform="rotate(45 10 10)" />
                  </g>
                </svg>
                <span className="font-display text-[16px] text-primary-foreground">
                  Your Marrakech Journey
                </span>
              </motion.button>
            </div>

            {/* branches */}
            {layout.branches.map((b) => {
              const plan = itinerary.days.find((d) => d.day.id === b.dayId)!;
              const day = plan.day;
              return (
                <div
                  key={b.id}
                  className="absolute z-[3]"
                  style={{ left: b.x, top: b.y, transform: "translate(-50%,-50%)" }}
                >
                  <motion.button
                    variants={itemVariants}
                    onClick={() => open(day.id)}
                    className="flex items-center gap-2.5 whitespace-nowrap rounded-2xl px-4 py-3 text-left shadow-lg"
                    style={{
                      background: ACCENT_VARS[day.accent].deep,
                      boxShadow: `0 12px 26px -12px ${ACCENT_VARS[day.accent].deep}`,
                    }}
                  >
                    <span className="flex flex-col items-start">
                      <span className="font-display text-[16px] text-white">{day.label}</span>
                      <span className="text-[11.5px] font-semibold text-white/80">
                        {plan.stops.length} stops · {formatDistance(plan.distanceKm)}
                      </span>
                    </span>
                  </motion.button>
                </div>
              );
            })}

            {/* leaves */}
            {layout.leaves.map((leaf) => {
              const stop = stopBySlotId[leaf.slotId];
              const day = days.find((d) => d.id === leaf.dayId)!;
              return (
                <div
                  key={leaf.id}
                  className="absolute z-[3]"
                  style={{ left: leaf.x, top: leaf.y, transform: "translate(-50%,-50%)" }}
                >
                  <motion.button
                    key={stop.id}
                    variants={itemVariants}
                    onClick={() => open(leaf.slotId)}
                    className="flex max-w-[168px] items-center gap-2.5 rounded-2xl border border-border bg-card px-3.5 py-2.5 text-left shadow-[0_8px_20px_-12px_rgba(20,12,6,0.35)]"
                  >
                    <span
                      className="h-full min-h-[28px] w-[5px] flex-none self-stretch rounded-full"
                      style={{ background: ACCENT_VARS[day.accent].deep }}
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-[13.5px] font-semibold leading-tight text-foreground">
                        {stop.title}
                      </span>
                      <span
                        className="block text-[11px] font-semibold"
                        style={{ color: ACCENT_VARS[day.accent].deep }}
                      >
                        ~ {stop.visit}
                      </span>
                    </span>
                  </motion.button>
                </div>
              );
            })}
          </motion.div>
        </div>
        </div>
      </div>
    </div>
  );
}
