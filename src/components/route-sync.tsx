"use client";

import { useRouteSync } from "@/lib/use-itinerary";

/**
 * Owns route fetching for the whole journey section.
 *
 * Renders nothing — it sits in the layout purely so there is exactly one place
 * asking for directions, rather than each view racing the others for the same
 * day.
 */
export function RouteSync() {
  useRouteSync();
  return null;
}
