"use client";

import { useEffect, useMemo } from "react";
import { useTripStore } from "@/lib/store";
import { buildItinerary, type Itinerary } from "@/lib/itinerary";
import { TRAVEL_HINTS, fetchRoute, isRoutableMode } from "@/lib/routing";
import type { Coordinates, TravelMode } from "@/lib/types";

/**
 * Every view's itinerary. The tree, the board, the map and the summary all
 * derive from exactly the same call, so they can never disagree about what the
 * trip is.
 */
export function useItinerary(): Itinerary {
  const slots = useTripStore((s) => s.slots);
  const board = useTripStore((s) => s.board);
  const prefs = useTripStore((s) => s.preferences);
  const sortMode = useTripStore((s) => s.sortMode);
  const travelMode = useTripStore((s) => s.travelMode);
  const routes = useTripStore((s) => s.routes);

  return useMemo(
    () => buildItinerary({ slots, board, prefs, sortMode, travelMode, routes }),
    [slots, board, prefs, sortMode, travelMode, routes],
  );
}

/**
 * Requests in flight, keyed by `routeKey`.
 *
 * Kept outside React because two mounted copies of the sync hook — or a rerender
 * between asking and answering — must not fire the same request twice. The store
 * entry going to `loading` covers the common case; this covers the race.
 */
const inFlight = new Set<string>();

/**
 * Fetches the real path for any day that does not have one yet.
 *
 * Mounted once, in the journey layout, so a route fetched for the map is
 * already there when the traveller opens the list. Days that come back
 * unroutable are left alone rather than retried — a missing token or an
 * unsupported mode will not fix itself on a rerender.
 */
export function useRouteSync(): void {
  const itinerary = useItinerary();
  const travelMode = useTripStore((s) => s.travelMode);
  const setRouteEntry = useTripStore((s) => s.setRouteEntry);

  useEffect(() => {
    for (const day of itinerary.days) {
      if (day.routeStatus !== "idle" || day.points.length < 2) continue;

      if (!isRoutableMode(travelMode)) {
        setRouteEntry(day.routeKey, {
          status: "unavailable",
          reason: TRAVEL_HINTS[travelMode],
        });
        continue;
      }

      void request(day.routeKey, day.points, travelMode);
    }
  }, [itinerary, travelMode, setRouteEntry]);
}

async function request(key: string, points: Coordinates[], mode: TravelMode): Promise<void> {
  if (inFlight.has(key)) return;
  inFlight.add(key);

  const { setRouteEntry } = useTripStore.getState();
  setRouteEntry(key, { status: "loading" });

  try {
    const result = await fetchRoute(points, mode);
    setRouteEntry(
      key,
      result.ok
        ? { status: "ready", route: result.route }
        : { status: "unavailable", reason: result.reason },
    );
  } catch {
    setRouteEntry(key, { status: "unavailable", reason: "Routing failed." });
  } finally {
    inFlight.delete(key);
  }
}
