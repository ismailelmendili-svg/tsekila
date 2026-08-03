import { DAYS, STOPS } from "@/lib/data/trip";
import { DEFAULT_BASE } from "@/lib/data/places";
import { haversineKm, nearestNeighbourOrder, routeLegsKm, walkMinutes } from "@/lib/geo";
import { stopsPerDay, visibleDayCount } from "@/lib/personalize";
import { parseVisitMinutes } from "@/lib/duration";
import type {
  Coordinates,
  Day,
  Preferences,
  Slot,
  SortMode,
  StopDetail,
} from "@/lib/types";

export interface PlannedStop {
  slotId: string;
  stop: StopDetail;
  /** Straight-line distance from the traveller's base. */
  fromBaseKm: number;
  /** Distance walked to get here from the previous stop (or the base). */
  legKm: number;
  legMinutes: number;
}

export interface DayPlan {
  day: Day;
  stops: PlannedStop[];
  /** Total walking distance for the day, base included. */
  distanceKm: number;
  /** Time at the stops plus time on foot between them. */
  minutes: number;
}

export interface Itinerary {
  base: Coordinates & { name?: string };
  days: DayPlan[];
  totalStops: number;
  totalDistanceKm: number;
  totalMinutes: number;
}

/**
 * The single source of truth behind the tree, list, map and summary views.
 *
 * Pure and cheap, so callers just wrap it in `useMemo` over the store slices
 * they already subscribe to — no derived state living in the store, nothing to
 * keep in sync.
 */
export function buildItinerary(
  slots: Record<string, Slot>,
  prefs: Preferences | null,
  sortMode: SortMode,
): Itinerary {
  const base = prefs?.base ?? DEFAULT_BASE;
  const dayCount = visibleDayCount(prefs, DAYS.length);

  const days: DayPlan[] = DAYS.slice(0, dayCount).map((day) => {
    const available = day.slotIds.filter((id) => slots[id]);
    const keep = stopsPerDay(prefs, available.length);

    // Trimming happens before ordering so a relaxed day keeps the *best*
    // stops, not just whichever two happen to sort first.
    const entries = available.slice(0, keep).map((slotId) => ({
      slotId,
      stop: STOPS[slots[slotId].currentStopId],
    }));

    const ordered = orderEntries(entries, base, sortMode);
    const legs = routeLegsKm(
      ordered.map((e) => e.stop),
      base,
    );

    const stops: PlannedStop[] = ordered.map((entry, i) => ({
      slotId: entry.slotId,
      stop: entry.stop,
      fromBaseKm: haversineKm(base, entry.stop),
      legKm: legs[i],
      legMinutes: walkMinutes(legs[i]),
    }));

    const distanceKm = legs.reduce((sum, km) => sum + km, 0);
    const minutes =
      stops.reduce((sum, s) => sum + parseVisitMinutes(s.stop.visit), 0) +
      stops.reduce((sum, s) => sum + s.legMinutes, 0);

    return { day, stops, distanceKm, minutes };
  });

  return {
    base,
    days,
    totalStops: days.reduce((sum, d) => sum + d.stops.length, 0),
    totalDistanceKm: days.reduce((sum, d) => sum + d.distanceKm, 0),
    totalMinutes: days.reduce((sum, d) => sum + d.minutes, 0),
  };
}

interface Entry {
  slotId: string;
  stop: StopDetail;
}

function orderEntries(entries: Entry[], base: Coordinates, mode: SortMode): Entry[] {
  if (mode === "planned" || entries.length < 2) return entries;

  // Ordering works on coordinates, so pair the slots back up afterwards.
  const ordered = nearestNeighbourOrder(
    entries.map((e) => e.stop),
    base,
  );
  return ordered.map((stop) => entries.find((e) => e.stop.id === stop.id)!);
}

export const SORT_LABELS: Record<SortMode, string> = {
  planned: "Plan order",
  nearest: "Nearest first",
};

export const SORT_HINTS: Record<SortMode, string> = {
  planned: "The order we curated, day by day.",
  nearest: "Least walking — each stop is the closest one from the last.",
};
