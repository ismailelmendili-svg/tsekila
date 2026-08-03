"use client";

import { useEffect, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import { useTheme } from "next-themes";
import { useTripStore } from "@/lib/store";
import { buildItinerary } from "@/lib/itinerary";
import { ACCENT_VARS } from "@/lib/accent";
import "leaflet/dist/leaflet.css";

const TILE = {
  light: {
    url: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
  },
  dark: {
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
  },
};

function pinIcon(color: string, num: number) {
  return L.divIcon({
    className: "mk-pin",
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    html: `<div style="width:28px;height:28px;border-radius:50%;border:2.5px solid var(--card);background:${color};color:#fff;font:700 13px 'Geist',sans-serif;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 10px rgba(0,0,0,.45)">${num}</div>`,
  });
}

/** Marks where the traveller is based — the point every distance is measured from. */
function baseIcon() {
  return L.divIcon({
    className: "mk-base",
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    html: `<div style="width:18px;height:18px;border-radius:50%;border:3px solid var(--card);background:var(--foreground);box-shadow:0 3px 8px rgba(0,0,0,.4)"></div>`,
  });
}

function FitToBounds({ points }: { points: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length) {
      map.fitBounds(points, { padding: [42, 42] });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points.length]);
  return null;
}

export function TripMap() {
  const slots = useTripStore((s) => s.slots);
  const preferences = useTripStore((s) => s.preferences);
  const sortMode = useTripStore((s) => s.sortMode);
  const setActive = useTripStore((s) => s.setActive);
  const { resolvedTheme } = useTheme();
  const tile = resolvedTheme === "light" ? TILE.light : TILE.dark;

  const itinerary = useMemo(
    () => buildItinerary(slots, preferences, sortMode),
    [slots, preferences, sortMode],
  );

  const base: [number, number] = [itinerary.base.lat, itinerary.base.lng];

  const allPoints = useMemo(
    () => [
      base,
      ...itinerary.days.flatMap(({ stops }) =>
        stops.map((s) => [s.stop.lat, s.stop.lng] as [number, number]),
      ),
    ],
    // `base` is derived from `itinerary`, so this covers both.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [itinerary],
  );

  return (
    <MapContainer
      center={[31.629, -7.99]}
      zoom={13}
      scrollWheelZoom
      zoomControl
      className="h-full w-full"
      style={{ background: "var(--clay)" }}
    >
      <TileLayer key={tile.url} url={tile.url} attribution={tile.attribution} maxZoom={19} />
      <FitToBounds points={allPoints} />

      {/* Each day's walk drawn from the base, in the current sort order. */}
      {itinerary.days.map(({ day, stops }) => (
        <Polyline
          key={day.id}
          positions={[base, ...stops.map((s) => [s.stop.lat, s.stop.lng] as [number, number])]}
          pathOptions={{
            color: ACCENT_VARS[day.accent].deep,
            weight: 3.5,
            dashArray: "2 9",
            opacity: 0.85,
          }}
        />
      ))}

      <Marker position={base} icon={baseIcon()} />

      {itinerary.days.map(({ day, stops }) =>
        stops.map((planned, i) => (
          <Marker
            key={planned.slotId}
            position={[planned.stop.lat, planned.stop.lng]}
            icon={pinIcon(ACCENT_VARS[day.accent].deep, i + 1)}
            eventHandlers={{ click: () => setActive(planned.slotId) }}
          />
        )),
      )}
    </MapContainer>
  );
}
