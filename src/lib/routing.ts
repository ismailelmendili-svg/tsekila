import type { Coordinates, RouteLine, TravelMode } from "@/lib/types";

export const TRAVEL_MODES: TravelMode[] = ["walking", "driving", "transit"];

export const TRAVEL_LABELS: Record<TravelMode, string> = {
  walking: "Walk",
  driving: "Drive",
  transit: "Transit",
};

/** For prose — "1.4 km on foot" reads better than "1.4 km walking". */
export const TRAVEL_ADVERB: Record<TravelMode, string> = {
  walking: "on foot",
  driving: "by car",
  transit: "by transit",
};

export const TRAVEL_HINTS: Record<TravelMode, string> = {
  walking: "Real walking directions — the lanes the medina actually has.",
  driving: "Road routing. Most of the old city is closed to cars, so expect detours.",
  transit: "Buses and trams are not covered by Mapbox Directions yet.",
};

/**
 * Mapbox Directions profiles.
 *
 * There is deliberately no transit profile: the Directions API does not have
 * one. The mode is wired through state, UI and this table so that dropping in a
 * transit provider is a one-line change here, but until then it routes to
 * nothing and the map falls back to straight lines.
 */
export const MAPBOX_PROFILE: Record<TravelMode, string | null> = {
  walking: "mapbox/walking",
  driving: "mapbox/driving",
  transit: null,
};

export function isRoutableMode(mode: TravelMode): boolean {
  return MAPBOX_PROFILE[mode] !== null;
}

/** Mapbox rejects more than 25 waypoints on a single Directions request. */
export const MAX_WAYPOINTS = 25;

/**
 * Identifies one exact routing request, so a day that has not changed is never
 * fetched twice and a day that has been reordered always is.
 *
 * Five decimal places is roughly a metre — finer than any of our coordinates,
 * coarse enough that float noise cannot invent a new key.
 */
export function routeKey(points: Coordinates[], mode: TravelMode): string {
  return `${mode}:${points.map((p) => `${p.lng.toFixed(5)},${p.lat.toFixed(5)}`).join(";")}`;
}

/** The `coords` query parameter: `lng,lat;lng,lat`, Mapbox's own ordering. */
export function encodePoints(points: Coordinates[]): string {
  return points.map((p) => `${p.lng},${p.lat}`).join(";");
}

export interface DirectionsSuccess {
  ok: true;
  route: RouteLine;
}

export interface DirectionsFailure {
  ok: false;
  reason: string;
}

/**
 * Asks our own route handler for a real path. The Mapbox token stays on the
 * server, so this never carries one.
 *
 * Failure is expected rather than exceptional — an unconfigured token, an
 * offline dev machine, a mode nobody routes — so it resolves with a reason
 * instead of throwing, and the caller draws a straight line.
 */
export async function fetchRoute(
  points: Coordinates[],
  mode: TravelMode,
  signal?: AbortSignal,
): Promise<DirectionsSuccess | DirectionsFailure> {
  if (!isRoutableMode(mode)) {
    return { ok: false, reason: "No directions provider for this mode yet." };
  }
  if (points.length < 2) {
    return { ok: false, reason: "Needs at least two points." };
  }
  if (points.length > MAX_WAYPOINTS) {
    return { ok: false, reason: `Too many stops to route in one go (max ${MAX_WAYPOINTS}).` };
  }

  const params = new URLSearchParams({ mode, coords: encodePoints(points) });

  try {
    const res = await fetch(`/api/directions?${params}`, { signal });
    const body = await res.json().catch(() => null);

    if (!res.ok) {
      return { ok: false, reason: body?.error ?? `Routing failed (${res.status}).` };
    }
    return { ok: true, route: body as RouteLine };
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    return { ok: false, reason: "Could not reach the routing service." };
  }
}
