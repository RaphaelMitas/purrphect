import type { Rarity } from "@/game/config";
import type { OpenedFind } from "@/game/parcels";
import { between, outCubic } from "./easing";

export type Cue =
  | "land"
  | "rip"
  | "give"
  | "slide"
  | "turn"
  | "turnHigher"
  | "hintEpic"
  | "hintLegendary"
  | "hintEpicLong"
  | "hintLegendaryLong"
  | "revealRare"
  | "revealEpic"
  | "revealLegendary"
  | "copy"
  | "rank"
  | "shown"
  | "hop"
  | "done";

export interface Moment {
  from: number;
  until: number;
}

export interface CardTimes {
  slideAt: number;
  hintAt: number;
  turnAt: number;
  turnMs: number;
  labelAt: number;
  moment: Moment | null;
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
  facesAt: number;
  hops: number;
  cheers: boolean;
  box: BoxTimes;
}

export const SLIDE_MS = 300;
export const COUNT_AFTER_LABEL_MS = 140;
export const COUNT_MS = 260;

const FIRST_SLIDE_AT = 90;
const HINT = { common: 0, rare: 380, epic: 640, legendary: 1150 } satisfies Record<Rarity, number>;
const TURN = { common: 250, rare: 260, epic: 280, legendary: 290 } satisfies Record<Rarity, number>;
const REST = { common: 260, rare: 320, epic: 380, legendary: 560 } satisfies Record<Rarity, number>;
export const FACE_SHOWS_AT = 0.56;
const EMPTY_BOX_MS = 700;
const GLOWS_AT_LEAST_MS = 250;

const USUAL = { firstTurnAt: 560, betweenTurns: 340, beforeHint: 120, longerHint: 1 };
const FIRST_EVER = { firstTurnAt: 1000, betweenTurns: 1500, beforeHint: 1150, longerHint: 2.2 };
const MANY = { slideEvery: 26, firstTurnAt: 520, turnEvery: 72, turnMs: 200 };
const FORWARD = { waitsMs: 200, staysMs: 620, afterMs: 90 };
export const STEPS_MS = 220;

export function forwardAt({ from, until }: Moment, time: number): number {
  "worklet";
  if (time < from || time >= until) return 0;
  return outCubic(between(time, from, STEPS_MS)) - between(time, until - STEPS_MS, STEPS_MS) ** 2;
}

const HESITATION_FRAMES = 2;
const LANDS_AFTER_SHARE = 0.4;
const USUAL_BOX = { cardsLeaveMs: 180, climbsAt: 240, longestFrameMs: 95, lastFrameMs: 420 };
const FIRST_BOX = { cardsLeaveMs: 320, climbsAt: 420, lastFrameMs: 900 };

export function isGreat(rarity: Rarity): boolean {
  "worklet";
  return rarity === "epic" || rarity === "legendary";
}
const HOPS = { common: 0, rare: 1, epic: 3, legendary: 0 } satisfies Record<Rarity, number>;
const isTreasure = ({ rarity, isNew }: OpenedFind) => isNew && isGreat(rarity);

function cardsOfOne(finds: OpenedFind[], isFirstEver: boolean): CardTimes[] {
  const pace = isFirstEver ? FIRST_EVER : USUAL;
  let turnAt = pace.firstTurnAt;
  return finds.map((find, i) => {
    const { rarity } = find;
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
      moment: isTreasure(find)
        ? { from: Math.max(hintAt, turnAt - GLOWS_AT_LEAST_MS), until: turnAt + TURN[rarity] }
        : null,
    };
    turnAt += pace.betweenTurns;
    return times;
  });
}

function cardsOfMany(finds: OpenedFind[]): CardTimes[] {
  let next = MANY.firstTurnAt;
  return finds.map((find, i) => {
    const { rarity } = find;
    const slideAt = FIRST_SLIDE_AT + i * MANY.slideEvery;
    if (!isTreasure(find)) {
      const turnAt = next;
      next += MANY.turnEvery;
      return {
        rarity,
        slideAt,
        hintAt: turnAt,
        turnAt,
        turnMs: MANY.turnMs,
        labelAt: turnAt + MANY.turnMs,
        moment: null,
      };
    }
    const hintAt = next + FORWARD.waitsMs;
    const turnAt = hintAt + HINT[rarity];
    const labelAt = turnAt + TURN[rarity] + FORWARD.staysMs + STEPS_MS;
    next = labelAt + FORWARD.afterMs;
    return { rarity, slideAt, hintAt, turnAt, turnMs: TURN[rarity], labelAt, moment: { from: hintAt, until: labelAt } };
  });
}

const HINTS = {
  usual: { epic: "hintEpic", legendary: "hintLegendary" },
  firstEver: { epic: "hintEpicLong", legendary: "hintLegendaryLong" },
} as const;
const REVEALS = { rare: "revealRare", epic: "revealEpic", legendary: "revealLegendary" } as const;

function cuesOf(card: CardTimes, find: OpenedFind, i: number, isLast: boolean, isFirstEver: boolean) {
  const { rarity, slideAt, hintAt, turnAt, turnMs, labelAt } = card;
  const cues: Timetable["cues"] = [
    { at: slideAt, cue: "slide", loud: false },
    { at: turnAt, cue: i % 2 === 0 ? "turn" : "turnHigher", loud: false },
  ];
  if (hintAt < turnAt && (rarity === "epic" || rarity === "legendary")) {
    cues.push({ at: hintAt, cue: HINTS[isFirstEver ? "firstEver" : "usual"][rarity], loud: false });
  }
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
    return card ? cuesOf(card, find, i, i === finds.length - 1, isFirstEver) : [];
  });
  const last = cards[cards.length - 1];
  const rest = many ? COUNT_AFTER_LABEL_MS + COUNT_MS : REST[last?.rarity ?? "common"];
  return {
    cards,
    cues: cues.sort((a, b) => a.at - b.at),
    endsAt: last ? last.labelAt + rest : EMPTY_BOX_MS,
    facesAt: last ? last.turnAt + last.turnMs * FACE_SHOWS_AT : 0,
    hops: HOPS[last?.rarity ?? "common"],
    cheers: last?.rarity === "legendary",
    box: boxTimes(climb, isFirstEver),
  };
}
