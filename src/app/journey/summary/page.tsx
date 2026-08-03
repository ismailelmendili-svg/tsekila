"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Bookmark, Share2, Check, MapPin, Footprints, Clock3 } from "lucide-react";
import { useTripStore } from "@/lib/store";
import { buildItinerary } from "@/lib/itinerary";
import { formatDistance } from "@/lib/geo";
import { ACCENT_VARS } from "@/lib/accent";
import { formatMinutes } from "@/lib/duration";
import { StopPhoto } from "@/components/stop-photo";
import { duration, ease } from "@/lib/motion";
import { cn } from "@/lib/utils";

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: duration.base, ease: ease.settle } },
};

export default function SummaryPage() {
  const slots = useTripStore((s) => s.slots);
  const preferences = useTripStore((s) => s.preferences);
  const sortMode = useTripStore((s) => s.sortMode);
  const setActive = useTripStore((s) => s.setActive);
  const [saved, setSaved] = useState(false);
  const [shared, setShared] = useState(false);

  const itinerary = useMemo(
    () => buildItinerary(slots, preferences, sortMode),
    [slots, preferences, sortMode],
  );

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  }

  async function handleShare() {
    const text = `My Marrakech journey: ${itinerary.days.length} days, ${
      itinerary.totalStops
    } stops, ${formatDistance(itinerary.totalDistanceKm)} on foot.\n${itinerary.days
      .map(
        (d) =>
          `Day ${d.day.dayNumber} — ${d.day.label}: ${d.stops
            .map((s) => s.stop.title)
            .join(", ")}`,
      )
      .join("\n")}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // clipboard unavailable — feedback still shown for the mock action
    }
    setShared(true);
    setTimeout(() => setShared(false), 1800);
  }

  return (
    <div className="mx-auto max-w-3xl px-5 pb-6 pt-6 sm:px-8">
      <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        Trip summary
      </div>
      <h1 className="font-display text-[26px] leading-tight text-foreground sm:text-[30px]">
        Ready to go
      </h1>

      <motion.div
        initial="hidden"
        animate="show"
        variants={containerVariants}
        className="mt-6 grid grid-cols-3 gap-3"
      >
        <StatTile
          variants={itemVariants}
          icon={<MapPin size={16} />}
          value={itinerary.totalStops}
          label="Stops"
        />
        <StatTile
          variants={itemVariants}
          icon={<Footprints size={16} />}
          value={formatDistance(itinerary.totalDistanceKm)}
          label="On foot"
          isText
        />
        <StatTile
          variants={itemVariants}
          icon={<Clock3 size={16} />}
          value={formatMinutes(itinerary.totalMinutes)}
          label="Total time"
          isText
        />
      </motion.div>

      <motion.div
        initial="hidden"
        animate="show"
        variants={containerVariants}
        className="mt-6 flex flex-col gap-3"
      >
        {itinerary.days.map(({ day, stops, distanceKm, minutes }) => (
          <motion.div
            key={day.id}
            variants={itemVariants}
            className="rounded-3xl border border-border bg-card p-4"
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className="h-2.5 w-2.5 flex-none rounded-full"
                  style={{ background: ACCENT_VARS[day.accent].deep }}
                />
                <span className="truncate font-display text-[17px] text-foreground">
                  Day {day.dayNumber} · {day.label}
                </span>
              </div>
              <span className="flex flex-none items-center gap-2.5 text-[12px] font-semibold text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Footprints size={11} />
                  {formatDistance(distanceKm)}
                </span>
                <span>{formatMinutes(minutes)}</span>
              </span>
            </div>

            {/* Photo strip — the day at a glance. */}
            <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              {stops.map(({ slotId, stop }) => (
                <button
                  key={slotId}
                  onClick={() => setActive(slotId)}
                  className="group relative w-[128px] flex-none text-left"
                >
                  <StopPhoto stop={stop} sizes="144px" className="h-20 w-full rounded-xl">
                    <span
                      className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"
                      aria-hidden
                    />
                  </StopPhoto>
                  <span className="pointer-events-none absolute inset-x-1.5 bottom-1.5 block truncate text-[11.5px] font-semibold text-white drop-shadow">
                    {stop.title}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        ))}
      </motion.div>

      <div className="mt-6 flex gap-3">
        <button
          onClick={handleSave}
          className={cn(
            "flex flex-1 items-center justify-center gap-2 rounded-2xl border-[1.5px] border-primary py-3.5 text-[14px] font-bold text-primary transition-all",
            saved && "border-emerald-700 text-emerald-700",
          )}
        >
          {saved ? <Check size={16} /> : <Bookmark size={16} />}
          {saved ? "Saved" : "Save"}
        </button>
        <button
          onClick={handleShare}
          className={cn(
            "flex flex-1 items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 text-[14px] font-bold text-primary-foreground shadow-[0_10px_22px_-10px_var(--primary)] transition-all",
          )}
        >
          {shared ? <Check size={16} /> : <Share2 size={16} />}
          {shared ? "Copied to clipboard" : "Share"}
        </button>
      </div>
    </div>
  );
}

function StatTile({
  icon,
  value,
  label,
  isText,
  variants,
}: {
  icon: React.ReactNode;
  value: string | number;
  label: string;
  isText?: boolean;
  variants: typeof itemVariants;
}) {
  return (
    <motion.div
      variants={variants}
      className="flex flex-col items-center gap-1.5 rounded-3xl border border-border bg-card px-3 py-5 text-center"
    >
      <span className="text-muted-foreground">{icon}</span>
      <span
        className={cn(
          "font-display text-foreground leading-none",
          isText ? "text-[19px]" : "text-[26px]",
        )}
      >
        {value}
      </span>
      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
    </motion.div>
  );
}
