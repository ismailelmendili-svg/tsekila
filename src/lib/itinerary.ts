import { DAYS, STOPS } from "@/lib/data/trip";
import { DEFAULT_BASE } from "@/lib/data/places";
import { haversineKm, nearestNeighbourOrder, routeLegsKm, travelMinutes } from "@/lib/geo";
import { routeKey } from "@/lib/routing";
import { parseVisitMinutes } from "@/lib/duration";
import type {
  Board,
  Coordinates,
  Day,
  Preferences,
  RouteEntry,
  RouteLine,
  Slot,
  SortMode,
  StopDetail,
  TravelMode,
} from "@/lib/types";

export interface PlannedStop {
  slotId: string;
  stop: StopDetail;
  /** Straight-line distance from the traveller's base. */
  fromBaseKm: number;
  /** Distance travelled to get here from the previous stop (or the base). */
  legKm: number;
  legMinutes: number;
}

export interface DayPlan {
  day: Day;
  stops: PlannedStop[];
  /** Total distance for the day, base included. */
  distanceKm: number;
  /** Time at the stops plus time spent getting between them. */
  minutes: number;
  /** Base then every stop, in order — exactly what gets routed. */
  points: Coordinates[];
  /** Identifies this day's routing request; see `lib/routing`. */
  routeKey: string;
  /** The real path, once the directions service has returned one. */
  route: RouteLine | null;
  routeStatus: RouteEntry["status"] | "idle";
  /** True when the numbers above are measured rather than estimated. */
  measured: boolean;
}

/** A stop sitting in the master list rather than on a day. */
export interface UnplannedStop {
  slotId: string;
  stop: StopDetail;
  fromBaseKm: number;
}

export interface Itinerary {
  base: Coordinates & { name?: string };
  days: DayPlan[];
  /** The master list the board drags from. */
  unassigned: UnplannedStop[];
  travelMode: TravelMode;
  totalStops: number;
  totalDistanceKm: number;
  totalMinutes: number;
}

export interface ItineraryInput {
  slots: Record<string, Slot>;
  board: Board;
  prefs: Preferences | null;
  sortMode: SortMode;
  travelMode: TravelMode;
  /** Real routes by `routeKey`. Missing entries fall back to estimates. */
  routes?: Record<string, RouteEntry>;
}

/**
 * The single source of truth behind the tree, board, map and summary views.
 *
 * Pure and cheap, so callers just wrap it in `useMemo` over the store slices
 * they already subscribe to — no derived state living in the store, nothing to
 * keep in sync. See `useItinerary` for the hook every view actually uses.
 *
 * What a day *contains* comes from the board, which is what dragging rewrites.
 * `sortMode` only decides the order within it.
 */
export function buildItinerary({
  slots,
  board,
  prefs,
  sortMode,
  travelMode,
  routes = {},
}: ItineraryInput): Itinerary {
  const base = prefs?.base ?? DEFAULT_BASE;

  const days: DayPlan[] = DAYS.filter((day) => board.days[day.id]).map((day) => {
    const entries = (board.days[day.id] ?? [])
      .filter((slotId) => slots[slotId])
      .map((slotId) => ({ slotId, stop: STOPS[slots[slotId].currentStopId] }));

    const ordered = orderEntries(entries, base, sortMode);
    const points: Coordinates[] = [base, ...ordered.map((e) => e.stop)];
    const key = routeKey(points, travelMode);
    const entry = routes[key];
    const route = entry?.status === "ready" ? entry.route : null;

    // A real route reports a distance and duration per hop; without one we fall
    // back to crow-flight with an urban detour factor.
    const estimated = routeLegsKm(
      ordered.map((e) => e.stop),
      base,
    );
    const usable = route && route.legs.length === ordered.length ? route.legs : null;

    const stops: PlannedStop[] = ordered.map((entry, i) => ({
      slotId: entry.slotId,
      stop: entry.stop,
      fromBaseKm: haversineKm(base, entry.stop),
      legKm: usable ? usable[i].distanceKm : estimated[i],
      legMinutes: usable ? usable[i].minutes : travelMinutes(estimated[i], travelMode),
    }));

    const distanceKm = route ? route.distanceKm : estimated.reduce((sum, km) => sum + km, 0);
    const travel = route ? route.minutes : stops.reduce((sum, s) => sum + s.legMinutes, 0);
    const minutes = stops.reduce((sum, s) => sum + parseVisitMinutes(s.stop.visit), 0) + travel;

    return {
      day,
      stops,
      distanceKm,
      minutes,
      points,
      routeKey: key,
      route,
      routeStatus: entry?.status ?? "idle",
      measured: route !== null,
    };
  });

  const unassigned: UnplannedStop[] = board.unassigned
    .filter((slotId) => slots[slotId])
    .map((slotId) => {
      const stop = STOPS[slots[slotId].currentStopId];
      return { slotId, stop, fromBaseKm: haversineKm(base, stop) };
    });

  return {
    base,
    days,
    unassigned,
    travelMode,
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

/**
 * The board arrangement a view is currently showing, which is not the stored
 * one when the list is sorted by distance. Dropping commits this, so what the
 * traveller rearranged is what gets saved.
 */
export function displayedBoard(itinerary: Itinerary): Board {
  return {
    days: Object.fromEntries(
      itinerary.days.map((d) => [d.day.id, d.stops.map((s) => s.slotId)]),
    ),
    unassigned: itinerary.unassigned.map((u) => u.slotId),
  };
}

const SORT_LABELS: Record<SortMode, string> = {
  planned: "Plan order",
  nearest: "Nearest first",
};

const SORT_HINTS: Record<SortMode, string> = {
  planned: "The order we curated, day by day.",
  nearest: "Least walking — each stop is the closest one from the last.",
};

/**
 * Once the traveller has dragged something, "the plan" is theirs rather than
 * ours, and the control should stop claiming otherwise.
 */
export function sortLabel(mode: SortMode, customised: boolean): string {
  return mode === "planned" && customised ? "Your order" : SORT_LABELS[mode];
}

export function sortHint(mode: SortMode, customised: boolean): string {
  return mode === "planned" && customised ? "Exactly as you arranged it." : SORT_HINTS[mode];
}
