import type { Day } from "@/lib/types";

export interface LayoutNode {
  id: string;
  x: number;
  y: number;
}

export interface LayoutLink {
  id: string;
  d: string;
  strokeWidth: number;
}

export interface TreeLayout {
  width: number;
  height: number;
  root: LayoutNode;
  branches: (LayoutNode & { dayId: string })[];
  leaves: (LayoutNode & { slotId: string; dayId: string })[];
  links: LayoutLink[];
}

const MARGIN_X = 110;
const ROOT_Y = 76;
const BRANCH_Y = 250;
const LEAF_START_Y = 420;
const LEAF_GAP_Y = 128;
const LEAF_MIN_GAP_Y = 108;
// deterministic organic wander so leaves don't sit in a rigid vertical line
const WANDER = [-1, 0.32, -0.62, 0.58, -0.25, 0.85];

/**
 * Computes root -> branch -> leaf positions programmatically from however
 * many days/slots exist, so the tree keeps its shape if the itinerary grows
 * or shrinks (rather than relying on hand-placed pixel coordinates).
 */
export function computeTreeLayout(days: Day[], slotIdsByDay: Record<string, string[]>): TreeLayout {
  const dayCount = Math.max(days.length, 1);
  const maxLeaves = Math.max(...days.map((d) => slotIdsByDay[d.id]?.length ?? 0), 1);

  const width = Math.max(680, dayCount * 230);
  const gapY = maxLeaves > 5 ? LEAF_MIN_GAP_Y : LEAF_GAP_Y;
  const height = LEAF_START_Y + (maxLeaves - 1) * gapY + 140;

  const innerWidth = width - MARGIN_X * 2;
  const branches = days.map((d, i) => ({
    id: d.id,
    dayId: d.id,
    x: MARGIN_X + ((i + 0.5) * innerWidth) / dayCount,
    y: BRANCH_Y,
  }));

  const root: LayoutNode = { id: "root", x: width / 2, y: ROOT_Y };

  const jitter = Math.min(75, innerWidth / dayCount / 3);
  const leaves: (LayoutNode & { slotId: string; dayId: string })[] = [];
  days.forEach((d, i) => {
    const branch = branches[i];
    const slotIds = slotIdsByDay[d.id] ?? [];
    slotIds.forEach((slotId, j) => {
      leaves.push({
        id: slotId,
        slotId,
        dayId: d.id,
        x: branch.x + WANDER[j % WANDER.length] * jitter,
        y: LEAF_START_Y + j * gapY,
      });
    });
  });

  const links: LayoutLink[] = [];
  branches.forEach((b) => {
    const my = (root.y + b.y) / 2;
    links.push({
      id: `root-${b.id}`,
      d: `M ${root.x} ${root.y} C ${root.x} ${my}, ${b.x} ${my}, ${b.x} ${b.y}`,
      strokeWidth: 3.2,
    });
  });
  leaves.forEach((leaf) => {
    const branch = branches.find((b) => b.dayId === leaf.dayId)!;
    const my = (branch.y + leaf.y) / 2;
    links.push({
      id: `${leaf.dayId}-${leaf.slotId}`,
      d: `M ${branch.x} ${branch.y} C ${branch.x} ${my}, ${leaf.x} ${my}, ${leaf.x} ${leaf.y}`,
      strokeWidth: 2.2,
    });
  });

  return { width, height, root, branches, leaves, links };
}
