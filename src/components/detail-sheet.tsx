"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Clock3,
  Hourglass,
  Footprints,
  Repeat,
  Sparkles,
  ChevronRight,
  X,
} from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useTripStore } from "@/lib/store";
import { DAY_BY_ID, ROOT_DETAIL, STOPS } from "@/lib/data/trip";
import { DEFAULT_BASE } from "@/lib/data/places";
import { formatDistance, haversineKm, walkMinutes } from "@/lib/geo";
import { StopPhoto, PhotoCredit } from "@/components/stop-photo";
import { ACCENT_CLASS, ACCENT_VARS } from "@/lib/accent";
import type { Accent } from "@/lib/types";
import { duration, ease } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Active =
  | { kind: "root" }
  | { kind: "day"; dayId: string }
  | { kind: "stop"; slotId: string; dayId: string };

function resolveActive(id: string | null): Active | null {
  if (!id) return null;
  if (id === "root") return { kind: "root" };
  if (DAY_BY_ID[id]) return { kind: "day", dayId: id };
  const slot = useTripStore.getState().slots[id];
  if (slot) return { kind: "stop", slotId: id, dayId: slot.dayId };
  return null;
}

export function DetailSheet() {
  const activeSlotId = useTripStore((s) => s.activeSlotId);
  const setActive = useTripStore((s) => s.setActive);
  const slots = useTripStore((s) => s.slots);
  const board = useTripStore((s) => s.board);
  const preferences = useTripStore((s) => s.preferences);
  const swapStop = useTripStore((s) => s.swapStop);
  const chooseAlternate = useTripStore((s) => s.chooseAlternate);
  const [showAlternates, setShowAlternates] = useState(false);

  const base = preferences?.base ?? DEFAULT_BASE;

  const active = resolveActive(activeSlotId);
  const open = !!active;

  const day = active && active.kind !== "root" ? DAY_BY_ID[active.dayId] : null;
  const accent: Accent = day?.accent ?? "terracotta";

  const stop = useMemo(() => {
    if (active?.kind !== "stop") return null;
    const slot = slots[active.slotId];
    return slot ? STOPS[slot.currentStopId] : null;
  }, [active, slots]);

  // Alternates are ordered by how far they are from your base, so the closest
  // swap is always the first thing you see.
  const alternates = useMemo(() => {
    if (active?.kind !== "stop") return [];
    const slot = slots[active.slotId];
    if (!slot) return [];
    return slot.alternateStopIds
      .map((id) => STOPS[id])
      .map((stop) => ({ stop, km: haversineKm(base, stop) }))
      .sort((a, b) => a.km - b.km);
  }, [active, slots, base]);

  // Read off the board, not the day's original slot list — otherwise a stop the
  // traveller dragged to another day would still be listed under this one.
  const dayChildren = useMemo(() => {
    if (active?.kind !== "day") return [];
    return (board.days[active.dayId] ?? [])
      .filter((slotId) => slots[slotId])
      .map((slotId) => ({ slotId, stop: STOPS[slots[slotId].currentStopId] }));
  }, [active, board, slots]);

  const rootChildren = useMemo(() => {
    if (active?.kind !== "root") return [];
    return Object.values(DAY_BY_ID).map((d) => ({ dayId: d.id, day: d }));
  }, [active]);

  function handleOpenChange(next: boolean) {
    if (!next) {
      setShowAlternates(false);
      setActive(null);
    }
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="mx-auto max-w-xl rounded-t-3xl border-border bg-card p-0 sm:rounded-t-3xl max-h-[88vh] overflow-y-auto no-scrollbar"
      >
        {active && (
          <div>
            <div className="flex justify-center pt-2.5 pb-1">
              <span className="h-1.5 w-9 rounded-full bg-foreground/15" />
            </div>

            {active.kind === "stop" && stop && (
              <div className="mx-4 mt-1">
                <StopPhoto
                  key={stop.id}
                  stop={stop}
                  sizes="(max-width: 640px) 100vw, 576px"
                  priority
                  className="flex h-52 items-end rounded-2xl p-4"
                >
                  {/* Keeps the title legible over whatever the photo does. */}
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
                    aria-hidden
                  />
                  <button
                    onClick={() => handleOpenChange(false)}
                    className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm"
                    aria-label="Close"
                  >
                    <X size={16} />
                  </button>
                  <div className="relative z-10">
                    <span className="mb-1.5 inline-block rounded-md bg-black/35 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-white/90 backdrop-blur-sm">
                      {stop.kind}
                    </span>
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={stop.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: duration.fast }}
                        className="font-display text-[21px] leading-tight text-white drop-shadow-md"
                      >
                        {stop.title}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </StopPhoto>
                <div className="mt-1.5 px-1">
                  <PhotoCredit stop={stop} />
                </div>
              </div>
            )}

            <div className="px-5 pb-8 pt-4">
              {active.kind !== "stop" && (
                <>
                  <div className="mb-1 flex items-center justify-between gap-3">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {active.kind === "root" ? ROOT_DETAIL.kind : `Branch · Day ${day?.dayNumber}`}
                    </span>
                    <button
                      onClick={() => handleOpenChange(false)}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-foreground"
                      aria-label="Close"
                    >
                      <X size={15} />
                    </button>
                  </div>
                  <h2 className="font-display text-[22px] leading-tight text-foreground">
                    {active.kind === "root" ? ROOT_DETAIL.title : day?.label}
                  </h2>
                </>
              )}

              <AnimatePresence mode="wait">
                <motion.p
                  key={activeSlotId + "-desc"}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: duration.fast }}
                  className="mt-3 text-[14.5px] leading-relaxed text-muted-foreground"
                >
                  {active.kind === "root"
                    ? ROOT_DETAIL.description
                    : active.kind === "day"
                      ? day?.description
                      : stop?.description}
                </motion.p>
              </AnimatePresence>

              {active.kind === "stop" && stop && (
                <div className="mt-5">
                  <div className="mb-2.5 flex gap-2.5">
                    <StatCard icon={<Clock3 size={13} />} label="Hours" value={stop.hours} />
                    <StatCard icon={<Hourglass size={13} />} label="Visit" value={stop.visit} />
                  </div>
                  <div className="mb-4">
                    <StatCard
                      icon={<Footprints size={13} />}
                      label={`From ${base.name ?? "your base"}`}
                      value={`${formatDistance(haversineKm(base, stop))} · about ${walkMinutes(
                        haversineKm(base, stop),
                      )} min on foot`}
                    />
                  </div>

                  <div className="flex gap-2.5">
                    <button
                      onClick={() => swapStop(active.slotId)}
                      className={cn(
                        "flex flex-1 items-center justify-center gap-2 rounded-2xl border-[1.5px] py-3.5 text-[14px] font-bold transition-colors",
                        ACCENT_CLASS[accent].text,
                        ACCENT_CLASS[accent].border,
                      )}
                    >
                      <Repeat size={16} />
                      Swap this
                    </button>
                    <button
                      onClick={() => setShowAlternates((v) => !v)}
                      className={cn(
                        "flex flex-1 items-center justify-center gap-2 rounded-2xl py-3.5 text-[14px] font-bold text-white shadow-lg transition-transform active:scale-[0.98]",
                        ACCENT_CLASS[accent].bgSolid,
                      )}
                    >
                      <Sparkles size={16} />
                      More like this
                    </button>
                  </div>

                  <AnimatePresence>
                    {showAlternates && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: duration.base, ease: ease.settle }}
                        className="overflow-hidden"
                      >
                        <div className="mb-2.5 mt-4 text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Swap in something else · nearest first
                        </div>
                        <div className="flex flex-col gap-2">
                          {alternates.map(({ stop: alt, km }) => (
                            <button
                              key={alt.id}
                              onClick={() => {
                                chooseAlternate(active.slotId, alt.id);
                                setShowAlternates(false);
                              }}
                              className="flex items-center gap-3 overflow-hidden rounded-xl border border-border bg-background/60 p-2 text-left"
                            >
                              <StopPhoto
                                stop={alt}
                                sizes="64px"
                                className="h-14 w-14 flex-none rounded-lg"
                              />
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-[13.5px] font-semibold text-foreground">
                                  {alt.title}
                                </span>
                                <span className="block truncate text-[12px] text-muted-foreground">
                                  {alt.kind}
                                </span>
                                <span className="mt-0.5 flex items-center gap-1 text-[11.5px] font-medium text-muted-foreground">
                                  <Footprints size={10} />
                                  {formatDistance(km)} away
                                </span>
                              </span>
                              <span className="flex-none pr-1 text-[11.5px] font-semibold text-muted-foreground">
                                ~ {alt.visit}
                              </span>
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {active.kind === "day" && (
                <div className="mt-5">
                  <div className="mb-2.5 text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
                    On this branch
                  </div>
                  <div className="flex flex-col gap-2">
                    {dayChildren.map(({ slotId, stop: s }) => (
                      <ChildRow
                        key={slotId}
                        label={s.title}
                        meta={`~ ${s.visit}`}
                        accent={accent}
                        onClick={() => setActive(slotId)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {active.kind === "root" && (
                <div className="mt-5">
                  <div className="mb-2.5 text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Three days
                  </div>
                  <div className="flex flex-col gap-2">
                    {rootChildren.map(({ dayId, day: d }) => (
                      <ChildRow
                        key={dayId}
                        label={d.label}
                        meta={d.meta}
                        accent={d.accent}
                        onClick={() => setActive(dayId)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex-1 rounded-2xl border border-border bg-background/60 p-3">
      <div className="mb-1 flex items-center gap-1.5 text-muted-foreground">
        {icon}
        <span className="text-[10.5px] font-semibold uppercase tracking-wider">{label}</span>
      </div>
      <div className="text-[13.5px] font-semibold text-foreground">{value}</div>
    </div>
  );
}

function ChildRow({
  label,
  meta,
  accent,
  onClick,
}: {
  label: string;
  meta: string;
  accent: Accent;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-2xl border border-border bg-background/60 p-3 text-left transition-colors hover:bg-accent"
    >
      <span
        className="h-2.5 w-2.5 flex-none rounded-full"
        style={{ background: ACCENT_VARS[accent].deep }}
      />
      <span className="flex-1 text-[14px] font-semibold text-foreground">{label}</span>
      <span className="flex-none text-[12px] font-semibold text-muted-foreground">{meta}</span>
      <ChevronRight size={16} className={ACCENT_CLASS[accent].text} />
    </button>
  );
}
