import { BlendMode, Skia } from "react-native-skia";
import { clipFrame, clipLength, frameNamed, loopFrame } from "./artwork";
import { type Brush, block, COLOURS, put, type Show, timeOf } from "./brush";
import { between, bump, outBack, outCubic } from "./easing";
import { CARD, type Slot } from "./layout";
import type { Opening } from "./opening";
import type { Rarity } from "./parcel";
import { type CardTimes, COUNT_AFTER_LABEL_MS, COUNT_MS, SLIDE_MS } from "./timing";

const STANDS_ABOVE_EDGE = 20;
const LEAVES_BOX_AT = 0.34;
const TURN_FRAMES_MS = 250;
const SPARK_MS = 560;
const EDGE_GOES_AT = 0.35;
const HEARTBEATS = 3;
const LIGHTS = {
  epic: { share: 0.75, startsIntoTurn: 40, length: clipLength("light/epic/burst"), centre: 38 },
  legendary: { share: 0.5, startsIntoTurn: 0, length: clipLength("light/legendary/burst"), centre: 38 },
};
const PIPS = {
  common: [-12, -4, 4, 12],
  rare: [-12, -4, 4, 12],
  epic: [-12, -4, 4, 12],
  legendary: [-22, -14, 14, 22],
};
const GREATNESS = {
  common: { dim: 0, sparks: 0, reach: 0 },
  rare: { dim: 0.14, sparks: 14, reach: 26 },
  epic: { dim: 0.42, sparks: 12, reach: 44 },
  legendary: { dim: 0.7, sparks: 18, reach: 64 },
} satisfies Record<Rarity, { dim: number; sparks: number; reach: number }>;
const SPARKS = {
  common: Skia.Color("#F5D9AC"),
  rare: Skia.Color("#9BEBBE"),
  epic: Skia.Color("#CDBBFF"),
  legendary: Skia.Color("#FFEBA3"),
};

function drawLight(brush: Brush, card: CardTimes, slot: Slot, time: number, { still, parcels }: Show) {
  "worklet";
  const { rarity, turnAt } = card;
  if (rarity !== "epic" && rarity !== "legendary") return;
  const { share, startsIntoTurn, length, centre } = LIGHTS[rarity];
  const since = time - turnAt - startsIntoTurn;
  if (since < 0) return;
  const points = Math.max(1, Math.round(slot.points * share * brush.density)) / brush.density;
  const at = { x: slot.x, y: slot.y - (CARD.height / 2) * slot.points + centre * points, points };
  if (parcels > 1 && (still || since >= length)) return;
  if (still) put(brush, frameNamed(`light/${rarity}/still`), at, { alpha: between(since, 0, 200) });
  else if (since < length) put(brush, clipFrame(`light/${rarity}/burst`, since), at);
  else put(brush, loopFrame(`light/${rarity}/shine`, since - length), at);
}

function drawSparks(brush: Brush, { rarity, turnAt, turnMs }: CardTimes, { x, y, points }: Slot, time: number) {
  "worklet";
  const since = time - turnAt - turnMs * 0.8;
  if (since < 0 || since > SPARK_MS) return;
  const { sparks, reach } = GREATNESS[rarity];
  const gone = since / SPARK_MS;
  const size = points * (gone > 0.65 ? 1 : 2);
  for (let i = 0; i < sparks; i++) {
    const angle = i * 2.39996 + 0.4;
    const far = outCubic(gone) * reach * (0.6 + ((i * 7) % 10) / 20);
    const left = x + Math.cos(angle) * (CARD.width * 0.46 + far) * points;
    const top = y - (CARD.height / 2) * points + Math.sin(angle) * (CARD.height * 0.46 + far) * points;
    block(brush, SPARKS[rarity], gone > 0.8 ? 0.6 : 1, [left, top + gone * gone * 20, size, size]);
  }
}

function drawPips(
  brush: Brush,
  i: number,
  time: number,
  card: CardTimes,
  at: Slot,
  alpha: number,
  { finds, still }: Show,
) {
  "worklet";
  const find = finds[i];
  if (!find) return;
  const { rank, rankedUp, rarity } = find;
  const counted = between(time, card.labelAt + COUNT_AFTER_LABEL_MS + (rankedUp ? COUNT_MS * 0.5 : 0), 220);
  PIPS[rarity].forEach((x, pip) => {
    "worklet";
    const isNewest = rankedUp && pip === rank - 1;
    const isFull = pip < rank && (!isNewest || counted > 0);
    const grows = isNewest && !still ? 1 + bump(counted) * 0.9 : 1;
    const frame = frameNamed(isFull ? `card/pip/${rarity}` : "card/pip/empty");
    const points = at.points * grows;
    put(
      brush,
      frame,
      { x: at.x + (x + 0.5) * at.points, y: at.y - 5 * at.points + (points - at.points) * 3.5, points },
      { alpha },
    );
  });
}

function drawCard(brush: Brush, i: number, opening: Opening, show: Show, inside: boolean) {
  "worklet";
  const { layout, timetable, finds, still } = show;
  const card = timetable.cards[i];
  const slot = layout.cards[i];
  const find = finds[i];
  if (!card || !slot || !find) return;
  const time = timeOf(opening, timetable);
  const { slideAt, hintAt, turnAt, turnMs, rarity } = card;
  const slid = between(time, slideAt, SLIDE_MS);
  if (slid <= 0 || slid < LEAVES_BOX_AT !== inside) return;

  const { parcel } = layout;
  const starts = { x: parcel.x, y: parcel.y - 3 * parcel.points, points: parcel.points * 0.6 };
  const flown = still ? 1 : outBack(slid);
  const across = still ? 1 : outCubic(slid);
  const turned = between(time, turnAt, turnMs);
  const waits = turnAt > hintAt ? between(time, hintAt, turnAt - hintAt) : 0;
  const isWaiting = waits > 0 && turned <= 0;
  const trembles = still || !isWaiting ? 0 : Math.round(Math.sin(time * 0.09) * (0.5 + waits));
  const beats = still || rarity === "rare" ? 0 : bump((waits * HEARTBEATS) % 1);
  const lands = still ? 0 : bump(between(time, turnAt + turnMs, 160)) * 0.07;
  const rises = still ? 0 : bump(turned) * 4 + (turned < 1 ? waits * 2 * (1 - turned) : 0);
  const isLeaving = opening.phase === "boxing";
  const leaves = isLeaving ? between(opening.clock, i * 18, timetable.box.cardsLeaveMs - i * 14) : 0;
  const points =
    (starts.points + (slot.points - starts.points) * across) *
    (1 + lands + (isWaiting ? waits * (0.04 + beats * 0.05) : 0));
  const at = {
    x: starts.x + (slot.x - starts.x) * across + trembles * slot.points,
    y:
      starts.y +
      (slot.y - starts.y) * flown -
      rises * slot.points -
      (still ? 0 : leaves * leaves * layout.height * 0.4) +
      lands * CARD.height * 0.5 * slot.points,
    points,
  };
  const alpha = (still ? slid : 1) * (1 - leaves);

  const isOver = turned >= 1;
  const turn = still ? null : clipFrame(`card/turn/${rarity}`, turned * TURN_FRAMES_MS);
  if (rarity !== "common" && turnAt > hintAt && waits > 0 && !isLeaving) {
    const edge = still ? frameNamed(`card/edge/${rarity}/still`) : loopFrame(`card/edge/${rarity}`, time - hintAt);
    const narrow = !turn || turned <= 0 ? 1 : turn.w / CARD.width;
    if (turned < EDGE_GOES_AT) put(brush, edge, at, { sx: narrow, alpha: Math.min(1, waits * 6) * alpha });
  }
  if (!isOver) {
    put(brush, turned > 0 && turn ? turn : frameNamed("card/back"), at, {
      alpha: still ? alpha * (1 - turned) : alpha,
    });
    if (!still) return;
  }
  const shows = still ? turned : 1;
  if (show.parcels > 1 && (rarity === "epic" || rarity === "legendary")) {
    put(brush, frameNamed(`card/edge/${rarity}/still`), at, { alpha: alpha * shows });
  }
  put(brush, frameNamed(`card/front/${rarity}`), at, { alpha: alpha * shows });
  const pops = still ? 1 : 0.55 + 0.45 * outBack(between(time, turnAt + turnMs, 230));
  put(
    brush,
    frameNamed(find.picture),
    { x: at.x, y: at.y - STANDS_ABOVE_EDGE * at.points, points: at.points * pops },
    { alpha: alpha * shows },
  );
  drawPips(brush, i, time, card, at, alpha * shows, show);
  if (!still) drawSparks(brush, card, at, time);
}

export function drawCardsInside(brush: Brush, opening: Opening, show: Show) {
  "worklet";
  for (let i = 0; i < show.finds.length; i++) drawCard(brush, i, opening, show, true);
}

export function drawCards(brush: Brush, opening: Opening, show: Show) {
  "worklet";
  const { layout, timetable } = show;
  const lastIndex = show.finds.length - 1;
  const last = timetable.cards[lastIndex];
  const slot = layout.cards[lastIndex];
  if (!last || !slot) return;
  const time = timeOf(opening, timetable);
  const isLit = last.turnAt > last.hintAt && opening.phase !== "boxing";
  const comes = between(time, last.hintAt, 240);
  const goes = between(time, last.turnAt + last.turnMs + 420, 420);
  const dim = isLit ? GREATNESS[last.rarity].dim * comes * (1 - goes) : 0;
  if (dim > 0) block(brush, COLOURS.night, dim, [-20, 0, layout.width + 40, layout.height]);
  if (isLit) drawLight(brush, last, slot, time, show);
  if (dim > 0) {
    const shade = Math.round(255 * (1 - dim * 0.75));
    brush.paint.setColorFilter(
      Skia.ColorFilter.MakeBlend(Skia.Color(`rgb(${shade}, ${shade}, ${shade})`), BlendMode.Modulate),
    );
  }
  for (let i = 0; i < lastIndex; i++) drawCard(brush, i, opening, show, false);
  brush.paint.setColorFilter(null);
  drawCard(brush, lastIndex, opening, show, false);
}

const SHAKES = {
  common: { by: 0, ms: 1 },
  rare: { by: 0, ms: 1 },
  epic: { by: 3, ms: 140 },
  legendary: { by: 6, ms: 280 },
} satisfies Record<Rarity, { by: number; ms: number }>;

export function shakeAt(opening: Opening, { timetable, still }: Show): number {
  "worklet";
  const last = timetable.cards[timetable.cards.length - 1];
  if (still || !last || opening.phase !== "opening") return 0;
  if (opening.clock < 120) return Math.sin(opening.clock * 0.13) * 3;
  const { by, ms } = SHAKES[last.rarity];
  const since = opening.clock - last.turnAt - last.turnMs;
  return since < 0 || since > ms ? 0 : Math.sin(since * 0.12) * by * (1 - since / ms);
}
