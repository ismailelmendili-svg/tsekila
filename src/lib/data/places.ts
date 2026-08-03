import type { Neighbourhood } from "@/lib/types";

/**
 * Where a traveller might be based. Distances and route ordering are all
 * measured from whichever of these the free text points at.
 */
export const NEIGHBOURHOODS: Neighbourhood[] = [
  { id: "medina", name: "the Medina", lat: 31.6258, lng: -7.9891 },
  { id: "gueliz", name: "Guéliz", lat: 31.6389, lng: -8.0106 },
  { id: "hivernage", name: "Hivernage", lat: 31.6222, lng: -8.0117 },
  { id: "palmeraie", name: "the Palmeraie", lat: 31.6667, lng: -7.95 },
  { id: "kasbah", name: "the Kasbah", lat: 31.6178, lng: -7.9869 },
  { id: "mellah", name: "the Mellah", lat: 31.6197, lng: -7.9822 },
  { id: "agdal", name: "Agdal", lat: 31.6, lng: -7.9833 },
  { id: "sidi-ghanem", name: "Sidi Ghanem", lat: 31.6789, lng: -8.0533 },
];

export const NEIGHBOURHOOD_BY_ID: Record<string, Neighbourhood> = Object.fromEntries(
  NEIGHBOURHOODS.map((n) => [n.id, n]),
);

/** Jemaa el-Fnaa — the default centre of gravity when nothing else is known. */
export const DEFAULT_BASE = NEIGHBOURHOOD_BY_ID.medina;
