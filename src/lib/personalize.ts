import { STOPS } from "@/lib/data/trip";
import { DEFAULT_BASE } from "@/lib/data/places";
import { haversineKm } from "@/lib/geo";
import type { Budget, Coordinates, Preferences, Slot, StopDetail } from "@/lib/types";

const BUDGET_LEVEL: Record<Budget, number> = { low: 1, mid: 2, high: 3 };

export interface ScoreBreakdown {
  total: number;
  /** Short human reasons, surfaced in the UI as "why this is here". */
  reasons: string[];
}

/**
 * Scores one candidate stop against the traveller's stated preferences.
 *
 * Weights are tuned so that a hard constraint (an access need, an explicit
 * "no nightlife") always outranks a soft taste signal, and distance only
 * breaks ties unless the traveller said walking is a problem.
 */
export function scoreStop(
  stop: StopDetail,
  prefs: Preferences | null,
  origin: Coordinates,
): ScoreBreakdown {
  const reasons: string[] = [];
  let total = 0;

  const km = haversineKm(origin, stop);

  if (!prefs) {
    return { total: -km * 0.4, reasons };
  }

  // --- interests they named ---
  const hits = stop.tags.filter((t) => prefs.interests.includes(t));
  if (hits.length > 0) {
    total += hits.length * 3;
    reasons.push(`Matches ${hits.join(", ")}`);
  }

  // --- things they ruled out ---
  const clashes = stop.tags.filter((t) => prefs.avoided.includes(t));
  if (clashes.length > 0) {
    total -= clashes.length * 8;
  }

  // --- budget fit ---
  if (prefs.budget) {
    const gap = Math.abs(stop.priceLevel - BUDGET_LEVEL[prefs.budget]);
    if (gap === 0) {
      total += 2;
      reasons.push("Fits your budget");
    } else if (gap === 1) {
      total -= 0.5;
    } else {
      total -= 3;
    }
  }

  // --- pace fit ---
  if (prefs.pace === "relaxed") {
    if (stop.intensity === "low") {
      total += 2;
      reasons.push("Easy going");
    }
    if (stop.intensity === "high") total -= 2.5;
  } else if (prefs.pace === "packed") {
    if (stop.intensity === "high") total += 1.5;
    if (stop.intensity === "low") total -= 0.5;
  }

  // --- access needs are close to hard constraints ---
  if (prefs.access.includes("step-free")) {
    if (stop.stepFree) {
      total += 4;
      reasons.push("Step-free");
    } else {
      total -= 7;
    }
  }
  if (prefs.access.includes("less-walking")) {
    total -= km * 1.6;
    if (stop.intensity === "low") total += 2;
  }
  if (prefs.access.includes("quiet") && stop.intensity === "high") {
    total -= 4;
  }
  if (prefs.access.includes("quiet") && stop.tags.includes("hidden")) {
    total += 2;
    reasons.push("Off the crowded track");
  }

  // --- who is travelling ---
  if (prefs.traveler && stop.suits.includes(prefs.traveler)) {
    total += 2;
  } else if (prefs.traveler) {
    total -= 1.5;
  }

  // --- distance as a gentle tiebreaker ---
  total -= km * 0.4;

  return { total, reasons };
}

/**
 * Rebuilds every slot so the highest-scoring candidate becomes the current
 * stop, with the rest kept as alternates in descending score order. The slot
 * structure is untouched, so swapping still works exactly as before.
 */
export function personaliseSlots(
  slots: Record<string, Slot>,
  prefs: Preferences | null,
  origin: Coordinates = DEFAULT_BASE,
): Record<string, Slot> {
  const next: Record<string, Slot> = {};

  for (const [slotId, slot] of Object.entries(slots)) {
    const candidates = [slot.currentStopId, ...slot.alternateStopIds]
      .map((id) => STOPS[id])
      .filter(Boolean);

    const ranked = candidates
      .map((stop) => ({ stop, score: scoreStop(stop, prefs, origin).total }))
      .sort((a, b) => b.score - a.score);

    next[slotId] = {
      ...slot,
      currentStopId: ranked[0].stop.id,
      alternateStopIds: ranked.slice(1).map((r) => r.stop.id),
    };
  }

  return next;
}

/**
 * How many days to actually show. We only have three curated days, so a
 * shorter stay trims the itinerary rather than inventing content for a longer
 * one.
 */
export function visibleDayCount(prefs: Preferences | null, available: number): number {
  if (!prefs?.days) return available;
  return Math.max(1, Math.min(prefs.days, available));
}

/**
 * Stops per day. Someone who asked for slow mornings gets a lighter day than
 * someone who wants to see everything.
 */
export function stopsPerDay(prefs: Preferences | null, available: number): number {
  if (prefs?.pace === "relaxed") return Math.max(1, Math.min(2, available));
  if (prefs?.access.includes("less-walking")) return Math.max(1, Math.min(2, available));
  return available;
}
