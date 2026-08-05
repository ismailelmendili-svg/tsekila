export type Accent = "terracotta" | "majorelle" | "saffron";

// ---- preference vocabulary ------------------------------------------------
// The free-text analyser maps whatever the traveller wrote onto these closed
// sets, so scoring never has to reason about raw prose.

export type Interest =
  | "history"
  | "food"
  | "crafts"
  | "nature"
  | "nightlife"
  | "shopping"
  | "hidden"
  | "photography"
  | "wellness"
  | "culture";

export type Traveler = "solo" | "couple" | "family" | "friends";
export type Budget = "low" | "mid" | "high";
export type Pace = "relaxed" | "balanced" | "packed";
export type AccessNeed = "step-free" | "less-walking" | "dietary" | "quiet";
export type Intensity = "low" | "medium" | "high";

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Neighbourhood extends Coordinates {
  id: string;
  name: string;
}

/** One thing we understood from the free text, shown back for confirmation. */
export interface Signal {
  field: "interest" | "traveler" | "budget" | "pace" | "days" | "access" | "base" | "avoid";
  label: string;
  /** The words in the traveller's own text that triggered this. */
  excerpt: string;
}

export interface Preferences {
  raw: string;
  interests: Interest[];
  avoided: Interest[];
  traveler: Traveler | null;
  budget: Budget | null;
  pace: Pace | null;
  days: number | null;
  access: AccessNeed[];
  base: Neighbourhood | null;
  signals: Signal[];
}

// ---- itinerary data -------------------------------------------------------

export interface Photo {
  src: string;
  alt: string;
  author: string;
  license: string;
  sourceUrl: string;
}

export interface StopDetail {
  id: string;
  title: string;
  kind: string;
  description: string;
  hours: string;
  visit: string;
  lat: number;
  lng: number;
  /** Shown behind the photo while it loads, and if it fails to load. */
  gradient: string;
  photo: Photo;
  tags: Interest[];
  priceLevel: 1 | 2 | 3;
  intensity: Intensity;
  stepFree: boolean;
  suits: Traveler[];
}

export interface Slot {
  slotId: string;
  dayId: string;
  currentStopId: string;
  alternateStopIds: string[];
}

export interface Day {
  id: string;
  dayNumber: number;
  label: string;
  meta: string;
  accent: Accent;
  description: string;
  slotIds: string[];
}

// ---- ordering -------------------------------------------------------------

/**
 * `planned` keeps whatever order the board is in — curated to begin with, the
 * traveller's own once they have dragged something; `nearest` reorders each day
 * by distance, chaining stops into the shortest walk it can find.
 */
export type SortMode = "planned" | "nearest";

/**
 * Which slots sit in which day, and in what order. This is what dragging
 * rewrites, and the only thing that decides what a day contains.
 *
 * `unassigned` is the master list the board drags from: stops personalisation
 * trimmed out, plus anything the traveller has pulled off a day.
 */
export interface Board {
  /** slotIds per day id, in walking order. */
  days: Record<string, string[]>;
  /** slotIds not scheduled anywhere. */
  unassigned: string[];
}

// ---- travel / routing -----------------------------------------------------

/**
 * How the traveller gets between stops. `walking` is the default — the medina
 * is barely drivable — and the other two exist so the toggle is wired end to
 * end. See MAPBOX_PROFILE in `lib/routing` for what each maps onto.
 */
export type TravelMode = "walking" | "driving" | "transit";

/** One hop of a real route, as measured by the directions service. */
export interface RouteLeg {
  distanceKm: number;
  minutes: number;
}

/** A real path between points, not the straight line between them. */
export interface RouteLine {
  /** [lat, lng] pairs in Leaflet's order, ready to hand to a Polyline. */
  coordinates: [number, number][];
  distanceKm: number;
  minutes: number;
  /** One entry per hop, so each stop can show a real "time from the last one". */
  legs: RouteLeg[];
}

/**
 * Routing is remote and optional — no token, no network, no transit provider —
 * so every consumer has to cope with not having a line yet.
 */
export type RouteEntry =
  | { status: "loading" }
  | { status: "ready"; route: RouteLine }
  | { status: "unavailable"; reason: string };
