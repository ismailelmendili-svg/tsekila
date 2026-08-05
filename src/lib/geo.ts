import type { Coordinates, TravelMode } from "@/lib/types";

const EARTH_RADIUS_KM = 6371;

/**
 * Average speeds through Marrakech. Walking is deliberately below the usual
 * 5 km/h — the souks are crowded and the lanes rarely run straight — and
 * driving is well below an open road, because most of the medina is closed to
 * cars and the rest is not quick.
 *
 * These are only used until real directions arrive; see `lib/routing`.
 */
const SPEED_KMH: Record<TravelMode, number> = {
  walking: 3.8,
  driving: 20,
  transit: 12,
};

/**
 * Straight-line distances underestimate real walking, because you follow
 * streets rather than crow-flight. This is the usual urban detour factor.
 */
const STREET_FACTOR = 1.3;

const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Great-circle distance between two points, in kilometres. */
export function haversineKm(a: Coordinates, b: Coordinates): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** "280 m" below a kilometre, "1.4 km" above it. */
export function formatDistance(km: number): string {
  if (!Number.isFinite(km)) return "—";
  if (km < 1) return `${Math.round(km * 100) * 10} m`;
  return `${km.toFixed(1)} km`;
}

/** Rough minutes for a straight-line distance, in the given mode. */
export function travelMinutes(km: number, mode: TravelMode = "walking"): number {
  return Math.round((km * STREET_FACTOR * 60) / SPEED_KMH[mode]);
}

/** Rough on-foot minutes for a straight-line distance. */
export function walkMinutes(km: number): number {
  return travelMinutes(km, "walking");
}

/** Ascending distance from `origin`. Does not mutate the input. */
export function sortByDistance<T extends Coordinates>(items: T[], origin: Coordinates): T[] {
  return [...items].sort((a, b) => haversineKm(origin, a) - haversineKm(origin, b));
}

/**
 * Greedy nearest-neighbour ordering: start at `origin`, repeatedly hop to the
 * closest stop not yet visited. Not the optimal tour, but for the handful of
 * stops in a day it is near-optimal and runs instantly.
 */
export function nearestNeighbourOrder<T extends Coordinates>(
  items: T[],
  origin: Coordinates,
): T[] {
  const remaining = [...items];
  const ordered: T[] = [];
  let cursor: Coordinates = origin;

  while (remaining.length > 0) {
    let bestIndex = 0;
    let bestKm = Infinity;
    remaining.forEach((item, i) => {
      const km = haversineKm(cursor, item);
      if (km < bestKm) {
        bestKm = km;
        bestIndex = i;
      }
    });
    const [next] = remaining.splice(bestIndex, 1);
    ordered.push(next);
    cursor = next;
  }

  return ordered;
}

/**
 * Distance of each hop along `origin -> items[0] -> items[1] -> ...`, so a
 * caller can label every stop with "how far from the last one".
 */
export function routeLegsKm(items: Coordinates[], origin: Coordinates): number[] {
  let cursor: Coordinates = origin;
  return items.map((item) => {
    const km = haversineKm(cursor, item);
    cursor = item;
    return km;
  });
}

/** Total length of that same chain. */
export function routeDistanceKm(items: Coordinates[], origin: Coordinates): number {
  return routeLegsKm(items, origin).reduce((sum, km) => sum + km, 0);
}
