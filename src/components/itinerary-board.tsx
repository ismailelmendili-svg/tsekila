"use client";

import {
  DragDropContext,
  Draggable,
  Droppable,
  type DraggableProvided,
  type DropResult,
} from "@hello-pangea/dnd";
import { Clock3, Footprints, GripVertical, Lightbulb, MapPin } from "lucide-react";
import { useTripStore } from "@/lib/store";
import { useItinerary } from "@/lib/use-itinerary";
import { displayedBoard, type DayPlan, type UnplannedStop } from "@/lib/itinerary";
import { UNASSIGNED_ID, applyDrag } from "@/lib/board";
import { formatDistance } from "@/lib/geo";
import { formatMinutes } from "@/lib/duration";
import { ACCENT_VARS } from "@/lib/accent";
import { StopPhoto } from "@/components/stop-photo";
import type { Accent, StopDetail } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * The itinerary as something you rearrange rather than read.
 *
 * Days are drop targets and so is the master list, so a stop can be reordered
 * within a day, moved to another day, set aside, or brought back — all through
 * the same drop.
 */
export function ItineraryBoard() {
  const itinerary = useItinerary();
  const commitBoard = useTripStore((s) => s.commitBoard);

  function handleDragEnd({ source, destination }: DropResult) {
    if (!destination) return;
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    // Indices are into what was on screen, which is not the stored order when
    // the itinerary is sorted by distance. Committing the displayed board makes
    // the drop mean what it looked like it meant.
    commitBoard(
      applyDrag(
        displayedBoard(itinerary),
        { listId: source.droppableId, index: source.index },
        { listId: destination.droppableId, index: destination.index },
      ),
    );
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {itinerary.days.map((plan) => (
          <DayColumn key={plan.day.id} plan={plan} />
        ))}
      </div>

      <IdeasList stops={itinerary.unassigned} />
    </DragDropContext>
  );
}

function DayColumn({ plan }: { plan: DayPlan }) {
  const { day, stops, distanceKm, minutes, measured, routeStatus } = plan;
  const setActive = useTripStore((s) => s.setActive);
  const accent = ACCENT_VARS[day.accent].deep;

  return (
    <div className="rounded-3xl border border-border bg-card p-4">
      <button
        onClick={() => setActive(day.id)}
        className="mb-3 flex w-full items-center justify-between gap-2 text-left"
      >
        <div>
          <div
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: accent }}
          >
            Day {day.dayNumber}
          </div>
          <div className="font-display text-[19px] leading-tight text-foreground">
            {day.label}
          </div>
          <div className="mt-0.5 flex items-center gap-2.5 text-[11.5px] font-medium text-muted-foreground">
            <span className="flex items-center gap-1">
              <Footprints size={11} />
              {measured ? "" : "~"}
              {formatDistance(distanceKm)}
            </span>
            <span className="flex items-center gap-1">
              <Clock3 size={11} />
              {measured ? "" : "~"}
              {formatMinutes(minutes)}
            </span>
            {routeStatus === "loading" && (
              <span className="animate-pulse text-muted-foreground/70">routing…</span>
            )}
          </div>
        </div>
        <span
          className="h-3 w-3 flex-none rounded-full"
          style={{ background: accent }}
        />
      </button>

      <Droppable droppableId={day.id}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={cn(
              "flex min-h-[92px] flex-col gap-2.5 rounded-2xl transition-colors",
              snapshot.isDraggingOver && "bg-accent/60 outline-2 outline-dashed outline-border",
            )}
          >
            {stops.map(({ slotId, stop, legKm, legMinutes, fromBaseKm }, i) => (
              <Draggable key={slotId} draggableId={slotId} index={i}>
                {(dragProvided, dragSnapshot) => (
                  <StopCard
                    provided={dragProvided}
                    dragging={dragSnapshot.isDragging}
                    stop={stop}
                    accent={day.accent}
                    position={i + 1}
                    onOpen={() => setActive(slotId)}
                  >
                    <span className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] font-medium text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock3 size={11} />
                        {stop.visit}
                      </span>
                      <span className="flex items-center gap-1">
                        <Footprints size={11} />
                        {measured ? "" : "~"}
                        {formatDistance(legKm)} · {legMinutes}m
                      </span>
                    </span>
                    <span className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-muted-foreground/80">
                      <MapPin size={10} />
                      {formatDistance(fromBaseKm)} from base
                    </span>
                  </StopCard>
                )}
              </Draggable>
            ))}
            {provided.placeholder}

            {stops.length === 0 && !snapshot.isDraggingOver && (
              <p className="px-2 py-6 text-center text-[12px] font-medium text-muted-foreground">
                Nothing here yet — drag an idea in.
              </p>
            )}
          </div>
        )}
      </Droppable>
    </div>
  );
}

/** The master list: everything not on a day, and the pool days are filled from. */
function IdeasList({ stops }: { stops: UnplannedStop[] }) {
  const setActive = useTripStore((s) => s.setActive);

  return (
    <div className="mt-5 rounded-3xl border border-dashed border-border bg-card/60 p-4">
      <div className="mb-1 flex items-center gap-2">
        <Lightbulb size={14} className="text-muted-foreground" />
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Ideas · not scheduled
        </span>
      </div>
      <p className="mb-3 text-[12px] font-medium text-muted-foreground">
        Stops we set aside to keep your days from getting heavy. Drag any of them onto a day —
        or drag one off a day to park it here.
      </p>

      <Droppable droppableId={UNASSIGNED_ID}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={cn(
              "grid min-h-[84px] grid-cols-1 gap-2.5 rounded-2xl transition-colors sm:grid-cols-2 lg:grid-cols-3",
              snapshot.isDraggingOver && "bg-accent/60 outline-2 outline-dashed outline-border",
            )}
          >
            {stops.map(({ slotId, stop, fromBaseKm }, i) => (
              <Draggable key={slotId} draggableId={slotId} index={i}>
                {(dragProvided, dragSnapshot) => (
                  <StopCard
                    provided={dragProvided}
                    dragging={dragSnapshot.isDragging}
                    stop={stop}
                    onOpen={() => setActive(slotId)}
                  >
                    <span className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] font-medium text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock3 size={11} />
                        {stop.visit}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin size={10} />
                        {formatDistance(fromBaseKm)} from base
                      </span>
                    </span>
                  </StopCard>
                )}
              </Draggable>
            ))}
            {provided.placeholder}

            {stops.length === 0 && !snapshot.isDraggingOver && (
              <p className="col-span-full px-2 py-6 text-center text-[12px] font-medium text-muted-foreground">
                Every stop is on a day. Drag one here to save it for later.
              </p>
            )}
          </div>
        )}
      </Droppable>
    </div>
  );
}

/**
 * One draggable stop.
 *
 * Only the grip drags: the rest of the card stays a real button, so tapping a
 * stop still opens it and keyboard users get both behaviours without one
 * swallowing the other.
 */
/* eslint-disable react-hooks/refs -- `provided` carries hello-pangea's callback
   refs, and handing them to the element they describe is the library's whole
   API. The rule's heuristic fires on any `*Ref` crossing a component boundary
   and cannot tell that from stashing a real ref in a prop. */
function StopCard({
  provided,
  dragging,
  stop,
  accent,
  position,
  onOpen,
  children,
}: {
  provided: DraggableProvided;
  dragging: boolean;
  stop: StopDetail;
  accent?: Accent;
  position?: number;
  onOpen: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      ref={provided.innerRef}
      {...provided.draggableProps}
      className={cn(
        "flex items-stretch gap-1 overflow-hidden rounded-2xl border border-border/70 bg-background/50 p-2 transition-shadow",
        dragging && "border-border bg-card shadow-[0_18px_38px_-14px_rgba(0,0,0,0.5)]",
      )}
    >
      <span
        {...provided.dragHandleProps}
        aria-label={`Reorder ${stop.title}`}
        className="flex flex-none cursor-grab items-center rounded-lg px-0.5 text-muted-foreground/60 transition-colors hover:text-foreground active:cursor-grabbing"
      >
        <GripVertical size={15} />
      </span>

      <button
        onClick={onOpen}
        className="group flex min-w-0 flex-1 gap-3 rounded-xl text-left transition-colors hover:bg-accent"
      >
        <StopPhoto stop={stop} sizes="88px" className="h-[74px] w-[74px] flex-none rounded-xl">
          {position !== undefined && accent && (
            <span
              className="absolute left-1 top-1 flex h-5 w-5 items-center justify-center rounded-full text-[10.5px] font-bold text-white shadow-sm"
              style={{ background: ACCENT_VARS[accent].deep }}
            >
              {position}
            </span>
          )}
        </StopPhoto>

        <span className="min-w-0 flex-1 py-0.5 pr-1">
          <span className="block truncate text-[14px] font-semibold text-foreground">
            {stop.title}
          </span>
          <span className="block truncate text-[12px] text-muted-foreground">{stop.kind}</span>
          {children}
        </span>
      </button>
    </div>
  );
}
