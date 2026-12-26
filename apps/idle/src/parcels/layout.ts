import type { Rarity } from "@/game/config";

export interface Area {
  width: number;
  height: number;
  top: number;
  bottom: number;
}

export interface Slot {
  x: number;
  y: number;
  points: number;
}

export interface Layout {
  width: number;
  height: number;
  parcel: Slot;
  cards: Slot[];
  labels: { left: number; top: number; width: number }[];
  footTop: number;
  forward: Slot;
}

export const TAPE = { from: -26, length: 52, low: 21 };
export const CARD = { width: 58, height: 78 };
const PARCEL = { width: 78, height: 43 };
const LARGEST_PARCEL = 9;
const PARCEL_STANDS = { left: 6, ground: 14 };
const FORWARD = 0.52;
const LARGEST_CARD = 7;
const SMALLEST_CARD = 1;
const HERO = 4 / 3;
const EDGE = 3;
export const HALO = { common: EDGE, rare: EDGE, epic: 14, legendary: 18 } satisfies Record<Rarity, number>;
const GAP = 12;
const MARGIN = 14;
const HERO_COLUMN = 1.7;
const WIDEST = 1100;

interface Row {
  cards: number[];
  lastColumn: number;
  scale: number;
  halo: number;
}

const whole = (points: number, density: number) => Math.max(1, Math.floor(points * density)) / density;

function rowsFor(count: number, isWide: boolean, halo: number): Row[] {
  const inOrder = Array.from({ length: count }, (_, i) => i);
  if (count <= 3) {
    if (isWide) return [{ cards: inOrder, lastColumn: HERO_COLUMN, scale: 1, halo }];
    return [
      { cards: inOrder.slice(0, -1), lastColumn: 1, scale: 1, halo: 0 },
      { cards: inOrder.slice(-1), lastColumn: 1, scale: HERO, halo },
    ];
  }
  const columns = isWide ? Math.ceil(count / 2) : 3;
  return Array.from({ length: Math.ceil(count / columns) }, (_, row) => ({
    cards: inOrder.slice(row * columns, (row + 1) * columns),
    lastColumn: 1,
    scale: 1,
    halo: EDGE,
  }));
}

const isWide = ({ width, height }: Area) => width > height;

export const isCramped = ({ height, top, bottom }: Area, textScale: number, many: boolean) =>
  (height - top - bottom) / textScale < (many ? 560 : 480);

export function arrange(
  area: Area,
  labelHeights: number[],
  footHeight: number,
  density: number,
  halo: number = EDGE,
): Layout {
  const { width, height, top, bottom } = area;
  const rows = rowsFor(labelHeights.length, isWide(area), halo).filter(({ cards }) => cards.length > 0);
  const labelOf = (row: Row) => Math.max(0, ...row.cards.map((card) => labelHeights[card] ?? 0));
  const usableWidth = Math.min(width, WIDEST) - 2 * MARGIN;
  const columnOf = ({ cards, lastColumn }: Row) => usableWidth / (cards.length - 1 + lastColumn);
  const texts = rows.reduce((sum, row) => sum + labelOf(row) + 2 * GAP, 0);
  const forCards = height - top - bottom - footHeight - 2 * MARGIN - texts;
  const tallest = forCards / rows.reduce((sum, { scale, halo }) => sum + scale * (CARD.height + 2 * halo), 0);
  const widest = Math.min(...rows.map((row) => columnOf(row) / (row.scale * (CARD.width + GAP / 2))));
  const base = Math.max(SMALLEST_CARD, Math.min(LARGEST_CARD, tallest, widest));
  const used = rows.reduce((sum, row) => sum + whole(base * row.scale, density) * (CARD.height + 2 * row.halo), texts);

  const cards: Slot[] = [];
  const labels: Layout["labels"] = [];
  let y = top + MARGIN + Math.max(0, (height - top - bottom - footHeight - 2 * MARGIN - used) / 2);
  for (const row of rows) {
    const points = whole(base * row.scale, density);
    y += points * row.halo;
    row.cards.forEach((card, i) => {
      const before = columnOf(row) * i;
      const column = i === row.cards.length - 1 ? columnOf(row) * row.lastColumn : columnOf(row);
      const x = (width - usableWidth) / 2 + before + column / 2;
      cards[card] = { x, y: y + points * CARD.height, points };
      labels[card] = {
        left: x - (column - GAP) / 2,
        top: y + points * (CARD.height + row.halo) + GAP / 2,
        width: column - GAP,
      };
    });
    y += points * (CARD.height + row.halo) + labelOf(row) + 2 * GAP;
  }

  const parcelPoints = Math.min(
    LARGEST_PARCEL,
    (width * 0.97) / PARCEL.width,
    ((height - top - bottom) * 0.3) / PARCEL.height,
  );
  const points = whole(parcelPoints, density);
  const forward = whole(
    Math.min(LARGEST_CARD, (width * FORWARD) / CARD.width, (height * FORWARD) / CARD.height),
    density,
  );
  return {
    width,
    height,
    parcel: { x: width / 2 - PARCEL_STANDS.left * points, y: height - PARCEL_STANDS.ground * points, points },
    forward: { x: width / 2, y: height * 0.46 + (CARD.height * forward) / 2, points: forward },
    cards,
    labels,
    footTop: height - bottom - MARGIN - footHeight,
  };
}
