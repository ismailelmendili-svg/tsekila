import { DAYS } from "@/lib/data/trip";
import { stopsPerDay, visibleDayCount } from "@/lib/personalize";
import type { Board, Preferences } from "@/lib/types";

/** Droppable id for the master list. Days use their own day id. */
export const UNASSIGNED_ID = "unassigned";

export interface BoardLocation {
  /** `UNASSIGNED_ID` or a day id. */
  listId: string;
  index: number;
}

/**
 * The starting arrangement for a set of preferences.
 *
 * Personalisation used to *drop* the stops it trimmed — a relaxed pace simply
 * meant you never saw the third stop. Now they land in the master list instead,
 * so trimming is a suggestion the traveller can drag back rather than a
 * decision made for them.
 */
export function buildBoard(prefs: Preferences | null): Board {
  const dayCount = visibleDayCount(prefs, DAYS.length);
  const days: Record<string, string[]> = {};
  const unassigned: string[] = [];

  DAYS.forEach((day, i) => {
    // Days beyond a short stay have no column to sit in, so everything on them
    // becomes an idea rather than a plan.
    if (i >= dayCount) {
      unassigned.push(...day.slotIds);
      return;
    }
    const keep = stopsPerDay(prefs, day.slotIds.length);
    days[day.id] = day.slotIds.slice(0, keep);
    unassigned.push(...day.slotIds.slice(keep));
  });

  return { days, unassigned };
}

/** Deep-enough copy that callers can splice the lists without touching state. */
function cloneBoard(board: Board): Board {
  return {
    days: Object.fromEntries(Object.entries(board.days).map(([id, ids]) => [id, [...ids]])),
    unassigned: [...board.unassigned],
  };
}

function listOf(board: Board, listId: string): string[] | null {
  if (listId === UNASSIGNED_ID) return board.unassigned;
  return board.days[listId] ?? null;
}

/**
 * Moves one slot between positions, and is the whole of what a drop does.
 *
 * Note the indices are into whatever the traveller was *looking at*. When the
 * list is sorted by distance that is not the stored order, so callers pass the
 * displayed arrangement in and commit the result — see `ItineraryBoard`.
 */
export function applyDrag(board: Board, from: BoardLocation, to: BoardLocation): Board {
  const next = cloneBoard(board);
  const source = listOf(next, from.listId);
  const target = listOf(next, to.listId);
  if (!source || !target) return board;

  const [moved] = source.splice(from.index, 1);
  if (!moved) return board;

  // Dropping past the end of a list is normal; clamp rather than leave a hole.
  target.splice(Math.min(to.index, target.length), 0, moved);
  return next;
}

/** Every slot on the board, so callers can spot ones that fell off it. */
export function boardSlotIds(board: Board): string[] {
  return [...Object.values(board.days).flat(), ...board.unassigned];
}
