"use client";

import { motion } from "framer-motion";
import { Clock3 } from "lucide-react";
import { useTripStore } from "@/lib/store";
import { DAYS, STOPS } from "@/lib/data/trip";
import { ACCENT_VARS } from "@/lib/accent";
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
  const setActive = useTripStore((s) => s.setActive);

  return (
    <div className="mx-auto max-w-6xl px-5 pb-6 pt-6 sm:px-8">
      <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        Day by day
      </div>
      <h1 className="font-display text-[26px] leading-tight text-foreground sm:text-[30px]">
        Your agenda
      </h1>

      <motion.div
        initial="hidden"
        animate="show"
        variants={containerVariants}
        className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3"
      >
        {DAYS.map((day) => (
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
              </div>
              <span
                className="h-3 w-3 flex-none rounded-full"
                style={{ background: ACCENT_VARS[day.accent].deep }}
              />
            </button>

            <div className="flex flex-col gap-2.5">
              {day.slotIds.map((slotId, i) => {
                const stop = STOPS[slots[slotId].currentStopId];
                return (
                  <button
                    key={slotId}
                    onClick={() => setActive(slotId)}
                    className="flex items-start gap-3 rounded-2xl border border-border/70 bg-background/50 p-3 text-left transition-colors hover:bg-accent"
                  >
                    <span
                      className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full text-[11px] font-bold text-white"
                      style={{ background: ACCENT_VARS[day.accent].deep }}
                    >
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] font-semibold text-foreground">
                        {stop.title}
                      </span>
                      <span className="block truncate text-[12px] text-muted-foreground">
                        {stop.kind}
                      </span>
                      <span className="mt-1 flex items-center gap-1 text-[11.5px] font-medium text-muted-foreground">
                        <Clock3 size={11} />
                        {stop.visit}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
