import { Skia } from "react-native-skia";
import type { Rarity } from "@/game/config";
import { isGreat } from "@/game/parcels";
import { cardFront, clipLength, frameAt, frameNamed, frameOnce } from "./artwork";
import { type Brush, block, COLOURS, put, type Show, timeOf, veiled } from "./brush";
import { cardPose, forwardness, towards } from "./cardPose";
import { between, bump, outBack, outCubic } from "./easing";
import { CARD, type Slot } from "./layout";
import type { Opening } from "./opening";
import { type CardTimes, COUNT_AFTER_LABEL_MS, COUNT_MS } from "./timing";

const STANDS_ABOVE_EDGE = 20;
const LEAVES_BOX_AT = 0.34;
const TURN_FRAMES_MS = 250;
const SPARK_MS = 560;
const EDGE_GOES_AT = 0.35;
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

function drawLight(brush: Brush, card: CardTimes, slot: Slot, time: number, alpha: number, { still }: Show) {
  "worklet";
  const { rarity, turnAt } = card;
  if (rarity !== "epic" && rarity !== "legendary") return;
  const { share, startsIntoTurn, length, centre } = LIGHTS[rarity];
  const since = time - turnAt - startsIntoTurn;
  if (since < 0) return;
  const points = Math.max(1, Math.round(slot.points * share * brush.density)) / brush.density;
  const at = { x: slot.x, y: slot.y - (CARD.height / 2) * slot.points + centre * points, points };
  if (still) put(brush, frameNamed(`light/${rarity}/still`), at, { alpha: alpha * between(since, 0, 200) });
  else if (since < length) put(brush, frameOnce(`light/${rarity}/burst`, since), at, { alpha });
  else put(brush, frameAt(`light/${rarity}/shine`, since - length), at, { alpha });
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
  const home = layout.cards[i];
  const find = finds[i];
  if (!card || !home || !find) return;
  const time = timeOf(opening, timetable);
  const { hintAt, turnAt, turnMs, rarity } = card;
  const { at, alpha, slid, turned, waits } = cardPose(card, home, i, opening, show);
  if (slid <= 0 || slid < LEAVES_BOX_AT !== inside) return;

  const isOver = turned >= 1;
  const turn = still ? null : frameOnce(`card/turn/${rarity}`, turned * TURN_FRAMES_MS);
  if (rarity !== "common" && turnAt > hintAt && waits > 0 && opening.phase !== "boxing") {
    const edge = still ? frameNamed(`card/edge/${rarity}/still`) : frameAt(`card/edge/${rarity}`, time - hintAt);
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
  if (show.parcels > 1 && isGreat(rarity)) {
    put(brush, frameNamed(`card/edge/${rarity}/still`), at, { alpha: alpha * shows });
  }
  put(brush, frameNamed(cardFront(rarity, find.rank)), at, { alpha: alpha * shows });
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
  const { layout, timetable, parcels } = show;
  const { cards } = timetable;
  const time = timeOf(opening, timetable);
  const focus = parcels === 1 ? cards.length - 1 : cards.findIndex((card) => forwardness(card, time, show) > 0);
  const card = cards[focus];
  const home = layout.cards[focus];
  const isLit = card && home && card.turnAt > card.hintAt && opening.phase !== "boxing";
  let dim = 0;
  if (isLit) {
    const forward = forwardness(card, time, show);
    const comes = between(time, card.hintAt, 240);
    const stays = parcels === 1 ? 1 - between(time, card.turnAt + card.turnMs + 150, 420) : forward;
    dim = GREATNESS[card.rarity].dim * comes * stays;
    if (dim > 0) block(brush, COLOURS.night, dim, [-20, 0, layout.width + 40, layout.height]);
    const slot = towards(home, layout.forward, forward);
    drawLight(brush, card, slot, time, parcels === 1 ? 1 : forward, show);
  }
  veiled(brush, dim * 0.75, () => {
    "worklet";
    for (let i = 0; i < cards.length; i++) if (i !== focus) drawCard(brush, i, opening, show, false);
  });
  if (card) drawCard(brush, focus, opening, show, false);
}

const SHAKES = {
  common: { by: 0, ms: 1 },
  rare: { by: 0, ms: 1 },
  epic: { by: 3, ms: 140 },
  legendary: { by: 6, ms: 280 },
} satisfies Record<Rarity, { by: number; ms: number }>;

export function shakeAt(opening: Opening, { timetable, still }: Show): number {
  "worklet";
  if (still || opening.phase !== "opening") return 0;
  if (opening.clock < 120) return Math.sin(opening.clock * 0.13) * 3;
  const card = timetable.cards.find(({ rarity, hintAt, turnAt, turnMs }) => {
    "worklet";
    const since = opening.clock - turnAt - turnMs;
    return hintAt < turnAt && since >= 0 && since < SHAKES[rarity].ms;
  });
  if (!card) return 0;
  const { by, ms } = SHAKES[card.rarity];
  const since = opening.clock - card.turnAt - card.turnMs;
  return Math.sin(since * 0.12) * by * (1 - since / ms);
}
