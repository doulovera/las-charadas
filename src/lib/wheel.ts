const TURNS = 4;
/** Share of a segment, on each side, where the wheel never stops: the pointer must be unambiguous. */
const EDGE = 0.18;

/** The segment under the pointer. Segment 0 starts at the top and they go clockwise, like the rotation (degrees). */
export function segmentAt(rotation: number, count: number): number {
  const angle = (((-rotation % 360) + 360) % 360);
  return Math.floor(angle / (360 / count)) % count;
}

/** Where a new spin stops, always several turns further on. */
export function nextRotation(rotation: number, count: number, random: () => number = Math.random): number {
  const size = 360 / count;
  const segment = Math.floor(random() * count);
  const within = EDGE + random() * (1 - EDGE * 2);
  const target = -(segment + within) * size;
  return rotation + TURNS * 360 + ((((target - rotation) % 360) + 360) % 360);
}

// Widest Chivo Black letters average under this many ems, with the tracking the labels use.
const CHAR_WIDTH = 0.6;
export const LABEL_LINE_HEIGHT = 1.1;
const MAX_LABEL_SIZE = 0.125;
export const HUB_RADIUS = 0.18;
const HUB_GAP = 0.03;

/**
 * Size and distance from the centre for a label that stays upright while the wheel turns,
 * all as shares of the wheel's radius. The circle around the text has to fit between the
 * hub, the rim (`outer`) and both sides of the segment, so it can't touch them at any angle.
 */
export function labelLayout(lines: string[], outer: number, count: number): { fontSize: number; distance: number } {
  const longest = Math.max(...lines.map((line) => line.length));
  const reach = Math.hypot((longest * CHAR_WIDTH) / 2, (lines.length * LABEL_LINE_HEIGHT) / 2);
  const side = Math.sin(Math.PI / Math.max(count, 2));
  const room = Math.min((outer - HUB_RADIUS - HUB_GAP) / 2, (outer * side) / (1 + side));
  const fontSize = Math.min(MAX_LABEL_SIZE, room / reach);
  return { fontSize, distance: outer - fontSize * reach };
}
