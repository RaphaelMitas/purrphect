import { ClipOp, Skia } from "react-native-skia";
import { frameNamed } from "./artwork";
import { type Brush, block, COLOURS, floor, put, type Show } from "./brush";
import { between, bump } from "./easing";
import type { Slot } from "./layout";
import { LANDS_AFTER_MS, type Opening } from "./opening";

export const TAPE = { from: -26, length: 52, low: 21 };

const STEPS = 9;
const HOLDS_BREATH_MS = 60;
const POPS_MS = 190;
const LEAVES = { at: 230, ms: 300 };
const LOOSE_MS = 620;

function clipped({ canvas }: Brush, left: number, right: number, height: number, draw: () => void) {
  "worklet";
  canvas.save();
  canvas.clipRect(Skia.XYWHRect(left, 0, Math.max(0, right - left), height), ClipOp.Intersect, false);
  draw();
  canvas.restore();
}

function besides(parcels: number, { x, y, points }: Slot, draw: (at: Slot) => void) {
  "worklet";
  for (let other = parcels - 1; other > 0; other--) {
    draw({ x: x + (other % 2 === 0 ? 1 : -1) * 17 * points, y: y - 5 * points, points });
  }
}

function hops(age: number): number {
  "worklet";
  const time = age % 2600;
  if (time < 1900 || time > 2300) return 0;
  return Math.abs(Math.sin(((time - 1900) / 200) * Math.PI)) * (time < 2100 ? 2 : 1);
}

function drawTear(
  brush: Brush,
  torn: number,
  at: Slot,
  { width, height }: Show["layout"],
  way: { sx: number; sy: number },
) {
  "worklet";
  if (torn <= 0.004) {
    put(brush, frameNamed("parcel/closed"), at, way);
    return;
  }
  const reached = TAPE.from + torn * TAPE.length;
  const tear = at.x + reached * at.points * way.sx;
  const next = Math.min(STEPS - 1, Math.max(0, Math.ceil(torn * STEPS) - 1));
  clipped(brush, tear, width, height, () => {
    "worklet";
    put(brush, frameNamed("parcel/closed"), at, way);
  });
  clipped(brush, 0, tear, height, () => {
    "worklet";
    put(brush, frameNamed(`parcel/tear/${next}`), at, way);
  });
  put(brush, frameNamed("parcel/tape"), { ...at, x: tear }, way);
}

function drawGuide(brush: Brush, { age, torn }: Opening, { x, y, points }: Slot) {
  "worklet";
  const lit = Math.floor((age / 60) % 30);
  for (let dot = 0; dot < 17; dot++) {
    if (dot / 17 < torn + 0.05) continue;
    const near = Math.abs(dot - lit);
    const left = x + (TAPE.from + 1 + dot * 3) * points;
    block(brush, COLOURS.guide, near < 1 ? 1 : near < 3 ? 0.7 : 0.25, [
      left,
      y - (TAPE.low + 3) * points,
      2 * points,
      points,
    ]);
  }
}

export function drawBits(brush: Brush, { bits }: Opening, { x, y, points }: Slot) {
  "worklet";
  for (const [i, bit] of bits.entries()) {
    const colour = i % 4 === 0 ? COLOURS.tape : bit.size > 1 ? COLOURS.paper : COLOURS.darkPaper;
    block(brush, colour, bit.age > bit.life * 0.7 ? 0.6 : 1, [
      x + bit.x * TAPE.length * points,
      y - 24 * points + bit.y,
      bit.size * points,
      bit.size * points * 0.7,
    ]);
  }
}

export function drawSealed(brush: Brush, opening: Opening, { layout, still, parcels, isFirstEver }: Show) {
  "worklet";
  const { age, torn } = opening;
  const { parcel, height } = layout;
  const { points } = parcel;
  const falls = still ? 1 : between(age, 0, LANDS_AFTER_MS);
  const landed = still ? 1 : between(age, LANDS_AFTER_MS, 180);
  const squash = bump(landed) * 0.13;
  const hop = still || torn > 0.02 || opening.touch ? 0 : hops(age);
  const strain = still || torn < 0.02 ? 0 : torn * 2 + Math.sin(torn * 80) * 0.5;
  const at = {
    x: parcel.x + strain * points,
    y: parcel.y - (1 - falls * falls) * height * 0.7 - hop * points,
    points,
  };
  const way = { sx: 1 + squash + torn * 0.03, sy: 1 - squash - torn * 0.03 };
  floor(brush, parcel, falls - hop * 0.06, 1);
  besides(parcels, at, (behind) => {
    "worklet";
    put(brush, frameNamed("parcel/closed"), behind, { sx: way.sx * 0.9, sy: way.sy * 0.9 });
  });
  drawTear(brush, torn, at, layout, way);
  if (isFirstEver && landed >= 1) drawGuide(brush, opening, at);
}

function popped(clock: number): { sx: number; sy: number } {
  "worklet";
  if (clock < HOLDS_BREATH_MS) return { sx: 1.05, sy: 0.9 };
  const pop = between(clock, HOLDS_BREATH_MS, POPS_MS);
  const stretch = Math.sin(pop * Math.PI * 1.5) * 0.17 * (1 - pop);
  return { sx: 1 - stretch * 0.5, sy: 1 + stretch };
}

export function drawOpened(brush: Brush, { clock }: Opening, show: Show, cardsInside: () => void) {
  "worklet";
  const { layout, still, parcels } = show;
  const { parcel, height } = layout;
  const { points } = parcel;
  const leaves = still ? (clock > 60 ? 1 : 0) : between(clock, LEAVES.at, LEAVES.ms) ** 2;
  if (leaves >= 1) {
    cardsInside();
    return;
  }
  const at = { x: parcel.x, y: parcel.y + leaves * (height - parcel.y + 60 * points), points };
  const way = still ? {} : popped(clock);
  floor(brush, parcel, 1 - leaves, 1 - leaves);
  if (clock < HOLDS_BREATH_MS && !still) {
    besides(parcels, at, (behind) => {
      "worklet";
      put(brush, frameNamed("parcel/closed"), behind, { sx: 0.9, sy: 0.9 });
    });
    put(brush, frameNamed(`parcel/tear/${STEPS - 1}`), at, way);
    return;
  }
  besides(parcels, at, (behind) => {
    "worklet";
    put(brush, frameNamed("parcel/open"), behind, { sx: 0.9, sy: 0.9 });
  });
  put(brush, frameNamed("parcel/openBack"), at, way);
  cardsInside();
  put(brush, frameNamed("parcel/openFront"), at, way);
}

export function drawLoosePieces(brush: Brush, { clock }: Opening, { layout, still }: Show) {
  "worklet";
  const time = clock - HOLDS_BREATH_MS;
  if (still || time < 0 || time > LOOSE_MS) return;
  const { x, y, points } = layout.parcel;
  const fall = time * time * 0.00034;
  const alpha = time > LOOSE_MS * 0.8 ? 0.6 : 1;
  const twirl = Math.max(0.2, Math.abs(Math.cos(time * 0.008)));
  put(
    brush,
    frameNamed("parcel/bow"),
    { x: x - time * 0.05 * points, y: y + (-21 - time * 0.16 + fall) * points, points },
    { sx: twirl, alpha },
  );
  put(
    brush,
    frameNamed("parcel/tape"),
    { x: x + (26 + time * 0.11) * points, y: y + (-time * 0.1 + fall) * points, points },
    { alpha },
  );
}
