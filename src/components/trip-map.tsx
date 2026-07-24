"use client";

import { useMemo } from "react";
import { MapContainer, TileLayer, Marker, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import { useTheme } from "next-themes";
import { useEffect } from "react";
import { useTripStore } from "@/lib/store";
import { DAYS, STOPS } from "@/lib/data/trip";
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
  const setActive = useTripStore((s) => s.setActive);
  const { resolvedTheme } = useTheme();
  const tile = resolvedTheme === "light" ? TILE.light : TILE.dark;

  const dayRoutes = useMemo(
    () =>
      DAYS.map((day) => {
        const stops = day.slotIds.map((slotId) => STOPS[slots[slotId].currentStopId]);
        return { day, stops };
      }),
    [slots],
  );

  const allPoints = useMemo(
    () =>
      dayRoutes.flatMap(({ stops }) => stops.map((s) => [s.lat, s.lng] as [number, number])),
    [dayRoutes],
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
      {dayRoutes.map(({ day, stops }) => (
        <Polyline
          key={day.id}
          positions={stops.map((s) => [s.lat, s.lng])}
          pathOptions={{
            color: ACCENT_VARS[day.accent].deep,
            weight: 3.5,
            dashArray: "2 9",
            opacity: 0.85,
          }}
        />
      ))}
      {dayRoutes.map(({ day, stops }) =>
        stops.map((stop, i) => (
          <Marker
            key={stop.id}
            position={[stop.lat, stop.lng]}
            icon={pinIcon(ACCENT_VARS[day.accent].deep, i + 1)}
            eventHandlers={{ click: () => setActive(day.slotIds[i]) }}
          />
        )),
      )}
    </MapContainer>
  );
}
