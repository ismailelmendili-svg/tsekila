"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Bookmark, Share2, Check, MapPin, CalendarDays, Clock3 } from "lucide-react";
import { useTripStore } from "@/lib/store";
import { DAYS, STOPS } from "@/lib/data/trip";
import { ACCENT_VARS } from "@/lib/accent";
import { parseVisitMinutes, formatMinutes } from "@/lib/duration";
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
  const [saved, setSaved] = useState(false);
  const [shared, setShared] = useState(false);

  const perDay = useMemo(
    () =>
      DAYS.map((day) => {
        const stops = day.slotIds.map((slotId) => STOPS[slots[slotId].currentStopId]);
        const minutes = stops.reduce((sum, s) => sum + parseVisitMinutes(s.visit), 0);
        return { day, stops, minutes };
      }),
    [slots],
  );

  const totalStops = perDay.reduce((sum, d) => sum + d.stops.length, 0);
  const totalMinutes = perDay.reduce((sum, d) => sum + d.minutes, 0);

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  }

  async function handleShare() {
    const text = `My Marrakech journey: ${DAYS.length} days, ${totalStops} stops.\n${perDay
      .map((d) => `Day ${d.day.dayNumber} — ${d.day.label}: ${d.stops.map((s) => s.title).join(", ")}`)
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
        <StatTile variants={itemVariants} icon={<MapPin size={16} />} value={totalStops} label="Stops" />
        <StatTile
          variants={itemVariants}
          icon={<CalendarDays size={16} />}
          value={DAYS.length}
          label="Days"
        />
        <StatTile
          variants={itemVariants}
          icon={<Clock3 size={16} />}
          value={formatMinutes(totalMinutes)}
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
        {perDay.map(({ day, stops, minutes }) => (
          <motion.div
            key={day.id}
            variants={itemVariants}
            className="rounded-3xl border border-border bg-card p-4"
          >
            <div className="mb-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: ACCENT_VARS[day.accent].deep }}
                />
                <span className="font-display text-[17px] text-foreground">
                  Day {day.dayNumber} · {day.label}
                </span>
              </div>
              <span className="text-[12px] font-semibold text-muted-foreground">
                {formatMinutes(minutes)}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {stops.map((s) => (
                <span
                  key={s.id}
                  className="rounded-full bg-background/60 px-2.5 py-1 text-[12px] font-medium text-foreground"
                >
                  {s.title}
                </span>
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
