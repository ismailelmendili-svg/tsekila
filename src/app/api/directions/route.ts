import type { NextRequest } from "next/server";
import { MAPBOX_PROFILE, MAX_WAYPOINTS } from "@/lib/routing";
import type { RouteLeg, RouteLine, TravelMode } from "@/lib/types";

const DIRECTIONS_BASE = "https://api.mapbox.com/directions/v5";

/**
 * Routes for a day change only when the traveller reorders it, and Marrakech's
 * streets change less often than that. A day of Data Cache saves the quota.
 */
const UPSTREAM_REVALIDATE_SECONDS = 86_400;

interface MapboxLeg {
  distance: number;
  duration: number;
}

interface MapboxRoute {
  distance: number;
  duration: number;
  geometry: { coordinates: [number, number][] };
  legs?: MapboxLeg[];
}

function fail(error: string, status: number) {
  return Response.json({ error }, { status });
}

/** `lng,lat;lng,lat` — rejected wholesale if any part of it is not a number. */
function parsePoints(raw: string | null): [number, number][] | null {
  if (!raw) return null;

  const points = raw.split(";").map((pair) => {
    const [lng, lat] = pair.split(",").map(Number);
    return [lng, lat] as [number, number];
  });

  const valid = points.every(
    ([lng, lat]) =>
      Number.isFinite(lng) && Number.isFinite(lat) && Math.abs(lng) <= 180 && Math.abs(lat) <= 90,
  );

  return valid ? points : null;
}

/**
 * Proxies Mapbox Directions.
 *
 * It exists so the token stays server-side, and so the whole app has one place
 * that knows Mapbox's response shape — everything downstream sees a `RouteLine`
 * in Leaflet's [lat, lng] order.
 */
export async function GET(request: NextRequest) {
  const token = process.env.MAPBOX_TOKEN;
  if (!token) {
    // Not an error worth shouting about: the app is designed to work without a
    // token, just with estimated straight lines instead of real ones.
    return fail("Routing is not configured — set MAPBOX_TOKEN to draw real routes.", 503);
  }

  const params = request.nextUrl.searchParams;
  const mode = params.get("mode") as TravelMode | null;
  const profile = mode ? MAPBOX_PROFILE[mode] : undefined;

  if (profile === undefined) return fail("Unknown travel mode.", 400);
  if (profile === null) return fail("No directions provider for this mode yet.", 501);

  const points = parsePoints(params.get("coords"));
  if (!points) return fail("Malformed coordinates.", 400);
  if (points.length < 2) return fail("Needs at least two points.", 400);
  if (points.length > MAX_WAYPOINTS) {
    return fail(`Too many stops to route in one go (max ${MAX_WAYPOINTS}).`, 400);
  }

  const coords = points.map(([lng, lat]) => `${lng},${lat}`).join(";");
  const url = new URL(`${DIRECTIONS_BASE}/${profile}/${coords}`);
  url.searchParams.set("geometries", "geojson");
  url.searchParams.set("overview", "full");
  url.searchParams.set("steps", "false");
  url.searchParams.set("access_token", token);

  let upstream: Response;
  try {
    upstream = await fetch(url, { next: { revalidate: UPSTREAM_REVALIDATE_SECONDS } });
  } catch {
    return fail("Could not reach Mapbox.", 502);
  }

  if (!upstream.ok) {
    return fail(`Mapbox refused the request (${upstream.status}).`, 502);
  }

  const data = (await upstream.json()) as { routes?: MapboxRoute[] };
  const route = data.routes?.[0];
  if (!route) return fail("No route between those stops.", 422);

  const legs: RouteLeg[] = (route.legs ?? []).map((leg) => ({
    distanceKm: leg.distance / 1000,
    minutes: Math.round(leg.duration / 60),
  }));

  const line: RouteLine = {
    // GeoJSON is [lng, lat]; Leaflet wants [lat, lng].
    coordinates: route.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
    distanceKm: route.distance / 1000,
    minutes: Math.round(route.duration / 60),
    legs,
  };

  return Response.json(line);
}
