import type { OpenedFind, Rarity } from "./parcel";

export type Cue =
  | "land"
  | "rip"
  | "give"
  | "slide"
  | "turn"
  | "turnHigher"
  | "hintEpic"
  | "hintLegendary"
  | "revealRare"
  | "revealEpic"
  | "revealLegendary"
  | "copy"
  | "rank"
  | "shown"
  | "hop"
  | "done";

export interface CardTimes {
  slideAt: number;
  hintAt: number;
  turnAt: number;
  turnMs: number;
  labelAt: number;
  rarity: Rarity;
}

interface BoxTimes {
  cardsLeaveMs: number;
  climbsAt: number;
  frameMs: number[];
  landsAt: number;
  endsAt: number;
}

export interface Timetable {
  cards: CardTimes[];
  cues: { at: number; cue: Cue; loud: boolean }[];
  endsAt: number;
  box: BoxTimes;
}

export const SLIDE_MS = 300;
export const COUNT_AFTER_LABEL_MS = 140;
export const COUNT_MS = 260;

const FIRST_SLIDE_AT = 90;
const HINT = { common: 0, rare: 380, epic: 640, legendary: 1150 } satisfies Record<Rarity, number>;
const TURN = { common: 250, rare: 260, epic: 280, legendary: 290 } satisfies Record<Rarity, number>;
const REST = { common: 260, rare: 320, epic: 380, legendary: 560 } satisfies Record<Rarity, number>;
const FACE_SHOWS_AT = 0.56;

const USUAL = { firstTurnAt: 560, betweenTurns: 340, beforeHint: 120, longerHint: 1 };
const FIRST_EVER = { firstTurnAt: 1000, betweenTurns: 1500, beforeHint: 1150, longerHint: 2.2 };
const MANY = { slideEvery: 26, firstTurnAt: 520, turnEvery: 72, turnMs: 200, hintMs: 170, beforeBest: 190 };

const HESITATION_FRAMES = 2;
const LANDS_AFTER_SHARE = 0.4;
const USUAL_BOX = { cardsLeaveMs: 180, climbsAt: 240, longestFrameMs: 95, lastFrameMs: 420 };
const FIRST_BOX = { cardsLeaveMs: 320, climbsAt: 420, lastFrameMs: 900 };

const isGreat = (rarity: Rarity) => rarity === "epic" || rarity === "legendary";

function cardsOfOne(finds: OpenedFind[], isFirstEver: boolean): CardTimes[] {
  const pace = isFirstEver ? FIRST_EVER : USUAL;
  let turnAt = pace.firstTurnAt;
  return finds.map(({ rarity }, i) => {
    const isLast = i === finds.length - 1;
    const hintAt = isLast ? turnAt - pace.betweenTurns + TURN.common + pace.beforeHint : turnAt;
    if (isLast) turnAt = hintAt + HINT[rarity] * pace.longerHint;
    const times = {
      rarity,
      slideAt: FIRST_SLIDE_AT + i * 70,
      hintAt,
      turnAt,
      turnMs: TURN[rarity],
      labelAt: turnAt + TURN[rarity],
    };
    turnAt += pace.betweenTurns;
    return times;
  });
}

function cardsOfMany(finds: OpenedFind[]): CardTimes[] {
  const firstGreat = finds.findIndex(({ rarity }) => isGreat(rarity));
  return finds.map(({ rarity }, i) => {
    const waits = firstGreat >= 0 && i >= firstGreat ? MANY.beforeBest : 0;
    const turnAt = MANY.firstTurnAt + i * MANY.turnEvery + waits;
    return {
      rarity,
      slideAt: FIRST_SLIDE_AT + i * MANY.slideEvery,
      hintAt: isGreat(rarity) ? turnAt - MANY.hintMs : turnAt,
      turnAt,
      turnMs: MANY.turnMs,
      labelAt: turnAt + MANY.turnMs,
    };
  });
}

const REVEALS = { rare: "revealRare", epic: "revealEpic", legendary: "revealLegendary" } as const;

function cuesOf(card: CardTimes, find: OpenedFind, i: number, isLast: boolean) {
  const { rarity, slideAt, hintAt, turnAt, turnMs, labelAt } = card;
  const cues: Timetable["cues"] = [
    { at: slideAt, cue: "slide", loud: false },
    { at: turnAt, cue: i % 2 === 0 ? "turn" : "turnHigher", loud: false },
  ];
  if (hintAt < turnAt && rarity === "epic") cues.push({ at: hintAt, cue: "hintEpic", loud: false });
  if (hintAt < turnAt && rarity === "legendary") cues.push({ at: hintAt, cue: "hintLegendary", loud: false });
  if (rarity !== "common" && (isLast || isGreat(rarity))) {
    cues.push({ at: turnAt + turnMs * FACE_SHOWS_AT, cue: REVEALS[rarity], loud: isLast });
  }
  const countedAt = labelAt + COUNT_AFTER_LABEL_MS + COUNT_MS;
  if (find.rankedUp && !find.isNew) cues.push({ at: countedAt, cue: "rank", loud: false });
  else if (!find.isNew) cues.push({ at: countedAt, cue: "copy", loud: false });
  return cues;
}

function boxTimes(climb: number[], isFirstEver: boolean): BoxTimes {
  const { cardsLeaveMs, climbsAt, lastFrameMs } = isFirstEver ? FIRST_BOX : USUAL_BOX;
  const frameMs = climb.map((ms, i) => {
    if (i === climb.length - 1) return lastFrameMs;
    if (isFirstEver) return ms;
    return i < HESITATION_FRAMES ? 0 : Math.min(ms, USUAL_BOX.longestFrameMs);
  });
  const until = (frame: number) => frameMs.slice(0, frame).reduce((sum, ms) => sum + ms, climbsAt);
  return {
    cardsLeaveMs,
    climbsAt,
    frameMs,
    landsAt: until(Math.round(climb.length * LANDS_AFTER_SHARE)),
    endsAt: until(climb.length),
  };
}

export function timetableFor(
  finds: OpenedFind[],
  { many, isFirstEver, climb }: { many: boolean; isFirstEver: boolean; climb: number[] },
): Timetable {
  const cards = many ? cardsOfMany(finds) : cardsOfOne(finds, isFirstEver);
  const cues = finds.flatMap((find, i) => {
    const card = cards[i];
    return card ? cuesOf(card, find, i, i === finds.length - 1) : [];
  });
  const last = cards[cards.length - 1];
  const rest = many ? COUNT_AFTER_LABEL_MS + COUNT_MS : REST[last?.rarity ?? "common"];
  return {
    cards,
    cues: cues.sort((a, b) => a.at - b.at),
    endsAt: last ? last.turnAt + last.turnMs + rest : 0,
    box: boxTimes(climb, isFirstEver),
  };
}
