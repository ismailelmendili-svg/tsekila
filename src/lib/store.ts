import { create } from "zustand";
import { QUESTIONS } from "@/lib/data/questions";
import { SLOTS, STOPS, DAYS, DAY_BY_ID } from "@/lib/data/trip";
import type { Answers, ChatMessage, QuestionKey, Slot } from "@/lib/types";

interface TripState {
  // onboarding
  messages: ChatMessage[];
  step: number;
  typing: boolean;
  pendingMulti: string[];
  answers: Answers;
  completed: boolean;

  // itinerary
  slots: Record<string, Slot>;
  activeSlotId: string | null; // null id like "root" | "a" | "b" | "c" | slotId

  bootstrapChat: () => void;
  appendUser: (text: string) => void;
  selectSingle: (opt: string) => void;
  toggleMulti: (opt: string) => void;
  submitMulti: () => void;

  setActive: (id: string | null) => void;
  swapStop: (slotId: string) => void;
  chooseAlternate: (slotId: string, stopId: string) => void;

  reset: () => void;
}

const initialSlots: Record<string, Slot> = Object.fromEntries(
  SLOTS.map((s) => [s.slotId, { ...s }]),
);

export const useTripStore = create<TripState>((set, get) => ({
  messages: [],
  step: 0,
  typing: false,
  pendingMulti: [],
  answers: {},
  completed: false,

  slots: initialSlots,
  activeSlotId: null,

  bootstrapChat: () => {
    if (get().messages.length > 0) return;
    set({ typing: true });
    setTimeout(() => {
      set({
        messages: [{ id: 0, from: "ai", text: QUESTIONS[0].q }],
        typing: false,
      });
    }, 850);
  },

  appendUser: (text) =>
    set((s) => ({
      messages: [...s.messages, { id: s.messages.length, from: "user", text }],
    })),

  selectSingle: (opt) => {
    const q = QUESTIONS[get().step];
    get().appendUser(opt);
    set((s) => ({ answers: { ...s.answers, [q.key as QuestionKey]: opt } }));
    advance(set, get);
  },

  toggleMulti: (opt) =>
    set((s) => ({
      pendingMulti: s.pendingMulti.includes(opt)
        ? s.pendingMulti.filter((x) => x !== opt)
        : [...s.pendingMulti, opt],
    })),

  submitMulti: () => {
    const q = QUESTIONS[get().step];
    const sel = get().pendingMulti;
    if (!sel.length) return;
    get().appendUser(sel.join(" · "));
    set((s) => ({
      answers: { ...s.answers, [q.key as QuestionKey]: sel },
      pendingMulti: [],
    }));
    advance(set, get);
  },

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
      messages: [],
      step: 0,
      typing: false,
      pendingMulti: [],
      answers: {},
      completed: false,
      slots: initialSlots,
      activeSlotId: null,
    }),
}));

function advance(
  set: (
    partial:
      | Partial<TripState>
      | ((state: TripState) => Partial<TripState>),
  ) => void,
  get: () => TripState,
) {
  const next = get().step + 1;
  if (next < QUESTIONS.length) {
    set({ typing: true });
    setTimeout(() => {
      set((s) => ({
        messages: [...s.messages, { id: s.messages.length, from: "ai", text: QUESTIONS[next].q }],
        typing: false,
        step: next,
      }));
    }, 950);
  } else {
    set({ typing: true });
    setTimeout(() => {
      set((s) => ({
        messages: [
          ...s.messages,
          {
            id: s.messages.length,
            from: "ai",
            text: "Perfect — I've woven it all into your journey. It's growing on the tree beside us. Tap any branch to explore.",
          },
        ],
        typing: false,
        completed: true,
        step: next,
      }));
    }, 1100);
  }
}

// ---- derived helpers (pure functions, not store state) ----

export function getStopForSlot(slotId: string) {
  const slot = useTripStore.getState().slots[slotId];
  return STOPS[slot.currentStopId];
}

export function getAlternatesForSlot(slotId: string) {
  const slot = useTripStore.getState().slots[slotId];
  return slot.alternateStopIds.map((id) => STOPS[id]);
}

export { QUESTIONS, SLOTS, STOPS, DAYS, DAY_BY_ID };
