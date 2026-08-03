import { create } from "zustand";
import { SLOTS, STOPS, DAYS, DAY_BY_ID } from "@/lib/data/trip";
import { DEFAULT_BASE } from "@/lib/data/places";
import { analysePreferences } from "@/lib/nlp";
import { personaliseSlots } from "@/lib/personalize";
import type { Preferences, Slot, SortMode } from "@/lib/types";

interface TripState {
  // onboarding — a single free-text description, analysed on submit
  draft: string;
  preferences: Preferences | null;
  analysing: boolean;

  // itinerary
  slots: Record<string, Slot>;
  sortMode: SortMode;
  activeSlotId: string | null; // "root" | a day id | a slot id

  setDraft: (text: string) => void;
  /** Analyses the text and rebuilds the itinerary around what it found. */
  submitDescription: (text: string) => void;
  clearPreferences: () => void;

  setSortMode: (mode: SortMode) => void;
  setActive: (id: string | null) => void;
  swapStop: (slotId: string) => void;
  chooseAlternate: (slotId: string, stopId: string) => void;

  reset: () => void;
}

const initialSlots: Record<string, Slot> = Object.fromEntries(
  SLOTS.map((s) => [s.slotId, { ...s }]),
);

/** Long enough to read as deliberate, short enough not to feel like waiting. */
const ANALYSIS_MS = 700;

export const useTripStore = create<TripState>((set, get) => ({
  draft: "",
  preferences: null,
  analysing: false,

  slots: initialSlots,
  sortMode: "planned",
  activeSlotId: null,

  setDraft: (text) => set({ draft: text }),

  submitDescription: (text) => {
    const trimmed = text.trim();
    if (!trimmed || get().analysing) return;

    set({ analysing: true, draft: trimmed });

    // The analysis itself is synchronous; the pause is purely so the
    // "reading your notes" state is legible rather than a flash.
    setTimeout(() => {
      const preferences = analysePreferences(trimmed);
      // Someone who told us walking is hard shouldn't have to find the
      // distance ordering themselves.
      const wantsShortWalk =
        preferences.access.includes("less-walking") ||
        preferences.access.includes("step-free");

      set({
        preferences,
        analysing: false,
        sortMode: wantsShortWalk ? "nearest" : "planned",
        slots: personaliseSlots(initialSlots, preferences, preferences.base ?? DEFAULT_BASE),
      });
    }, ANALYSIS_MS);
  },

  clearPreferences: () =>
    set({ preferences: null, draft: "", slots: initialSlots, activeSlotId: null }),

  setSortMode: (mode) => set({ sortMode: mode }),

  setActive: (id) => set({ activeSlotId: id }),

  swapStop: (slotId) =>
    set((s) => {
      const slot = s.slots[slotId];
      if (!slot || slot.alternateStopIds.length === 0) return s;
      const [next, ...rest] = slot.alternateStopIds;
      const updated: Slot = {
        ...slot,
        currentStopId: next,
        alternateStopIds: [...rest, slot.currentStopId],
      };
      return { slots: { ...s.slots, [slotId]: updated } };
    }),

  chooseAlternate: (slotId, stopId) =>
    set((s) => {
      const slot = s.slots[slotId];
      if (!slot || slot.currentStopId === stopId) return s;
      if (!slot.alternateStopIds.includes(stopId)) return s;
      const restAlternates = slot.alternateStopIds.filter((id) => id !== stopId);
      const updated: Slot = {
        ...slot,
        currentStopId: stopId,
        alternateStopIds: [...restAlternates, slot.currentStopId],
      };
      return { slots: { ...s.slots, [slotId]: updated } };
    }),

  reset: () =>
    set({
      draft: "",
      preferences: null,
      analysing: false,
      slots: initialSlots,
      sortMode: "planned",
      activeSlotId: null,
    }),
}));

// ---- derived helpers (pure functions, not store state) ----

export function getStopForSlot(slotId: string) {
  const slot = useTripStore.getState().slots[slotId];
  return STOPS[slot.currentStopId];
}

export function getAlternatesForSlot(slotId: string) {
  const slot = useTripStore.getState().slots[slotId];
  return slot.alternateStopIds.map((id) => STOPS[id]);
}

export { SLOTS, STOPS, DAYS, DAY_BY_ID };
