import { random } from "@/scene/random";
import type { Cue, Timetable } from "./timing";

interface Bit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
}

interface Touch {
  x: number;
  heldMs: number;
  moved: boolean;
  speed: number;
  before: number;
  at: number;
  last: number;
}

export interface Opening {
  phase: "sealed" | "opening" | "shown" | "boxing" | "done";
  age: number;
  clock: number;
  torn: number;
  pull: number;
  tearsAlone: boolean;
  touch: Touch | null;
  rushes: boolean;
  bits: Bit[];
  seed: number;
}

export const LANDS_AFTER_MS = 300;
const NOTCHES = 12;
const GIVES_AT = 0.8;
const ACCIDENTAL_TAP_MS = 350;
const READY_AFTER_MS = 700;

const TRAVEL = 0.8;
const FOLLOW_MS = 20;
const RELAX_MS = 190;
const KEPT_AFTER_LETTING_GO = 0.55;
const ALONE_PER_MS = 1 / 330;
const DRAG_STARTS_AFTER = 5;
const FLICK_PER_MS = 0.55;
const HOLD_MS = 230;
const RUSH = 9;
const BIT_GRAVITY = 0.0011;
const MOST_BITS = 60;

export const sealed = (seed: number): Opening => ({
  phase: "sealed",
  age: 0,
  clock: 0,
  torn: 0,
  pull: 0,
  tearsAlone: false,
  touch: null,
  rushes: false,
  bits: [],
  seed,
});

function enter(opening: Opening, phase: Opening["phase"]) {
  "worklet";
  opening.phase = phase;
  opening.age = 0;
  opening.clock = 0;
}

export function tearOpen(opening: Opening) {
  "worklet";
  if (opening.phase === "sealed") opening.tearsAlone = true;
}

export function touchDown(opening: Opening, x: number, at: number) {
  "worklet";
  if (opening.phase === "sealed" && opening.age < READY_AFTER_MS) return;
  opening.touch = { x, heldMs: 0, moved: false, speed: 0, before: opening.pull, at, last: x };
}

export function touchMove(opening: Opening, x: number, at: number, stripWidth: number) {
  "worklet";
  const { touch } = opening;
  if (!touch || opening.phase !== "sealed" || opening.tearsAlone) return;
  const way = x - touch.x;
  if (!touch.moved && Math.abs(way) < DRAG_STARTS_AFTER) return;
  touch.moved = true;
  const pulled = touch.before + way / (stripWidth * TRAVEL);
  const ms = Math.max(1, at - touch.at);
  touch.at = at;
  touch.speed += ((x - touch.last) / ms - touch.speed) * 0.5;
  touch.last = x;
  opening.pull = Math.max(0, Math.min(1, pulled));
}

function isInMoment({ clock }: Opening, { cards }: Timetable): boolean {
  "worklet";
  return cards.some(({ moment }) => moment !== null && clock >= moment.from && clock < moment.until);
}

function hurryTo(opening: Opening, target: number, timetable: Timetable) {
  "worklet";
  if (isInMoment(opening, timetable)) return;
  const next = timetable.cards.find(({ moment }) => moment !== null && moment.from > opening.clock);
  opening.clock = Math.min(target, next?.moment?.from ?? target);
}

function finishCard(opening: Opening, timetable: Timetable) {
  "worklet";
  const next = timetable.cards.find(({ turnAt }) => turnAt > opening.clock + 1);
  hurryTo(opening, next ? next.turnAt : timetable.endsAt, timetable);
}

export function goOn(opening: Opening) {
  "worklet";
  if (opening.phase === "shown") enter(opening, "boxing");
  else if (opening.phase === "boxing") opening.clock = Number.MAX_SAFE_INTEGER;
}

export function touchUp(opening: Opening, timetable: Timetable) {
  "worklet";
  const { touch, phase } = opening;
  opening.touch = null;
  opening.rushes = false;
  if (!touch) return;
  const isTap = !touch.moved && touch.heldMs < HOLD_MS;
  if (phase === "sealed") {
    const flicked = Math.abs(touch.speed) > FLICK_PER_MS;
    if (isTap || flicked) tearOpen(opening);
    else if (!opening.tearsAlone) opening.pull = opening.torn * KEPT_AFTER_LETTING_GO;
    return;
  }
  if (!isTap) return;
  if (phase === "opening") finishCard(opening, timetable);
  else if (phase !== "shown" || opening.age > ACCIDENTAL_TAP_MS) goOn(opening);
}

function scatter(opening: Opening, count: number, spread: number) {
  "worklet";
  for (let i = 0; i < count && opening.bits.length < MOST_BITS; i++) {
    opening.bits.push({
      x: spread > 1 ? random(opening) - 0.5 : opening.torn - 0.5,
      y: 0,
      vx: (random(opening) - 0.5) * 0.34 * spread - 0.05,
      vy: -(0.12 + random(opening) * 0.26) * spread,
      age: 0,
      life: 420 + random(opening) * 380,
      size: random(opening) < 0.4 ? 2 : 1,
    });
  }
}

function stepBits(opening: Opening, ms: number) {
  "worklet";
  for (const bit of opening.bits) {
    bit.age += ms;
    bit.vy += BIT_GRAVITY * ms;
    bit.x += (bit.vx * ms) / 300;
    bit.y += bit.vy * ms;
  }
  opening.bits = opening.bits.filter(({ age, life }) => age < life);
}

function stepTear(opening: Opening, ms: number, still: boolean): Cue[] {
  "worklet";
  const heard: Cue[] = [];
  const before = opening.torn;
  if (opening.age - ms < LANDS_AFTER_MS && opening.age >= LANDS_AFTER_MS) heard.push("land");
  const held = opening.touch && !opening.touch.moved && opening.touch.heldMs >= HOLD_MS;
  if (held) opening.tearsAlone = true;
  if (opening.tearsAlone) opening.pull = Math.min(1, opening.pull + ALONE_PER_MS * ms * (held ? 2.2 : 1));
  const follows = opening.touch || opening.tearsAlone ? FOLLOW_MS : RELAX_MS;
  opening.torn += (opening.pull - opening.torn) * (1 - Math.exp(-ms / follows));
  const notches = Math.floor(opening.torn * NOTCHES) - Math.floor(before * NOTCHES);
  if (notches > 0) {
    heard.push("rip");
    if (!still) scatter(opening, 2, 1);
  }
  if (opening.torn < GIVES_AT) return heard;
  enter(opening, "opening");
  opening.rushes = Boolean(held);
  if (!still) scatter(opening, 26, 1.7);
  return [...heard, "give"];
}

export function step(opening: Opening, ms: number, timetable: Timetable, still: boolean): Cue[] {
  "worklet";
  opening.age += ms;
  if (opening.touch) opening.touch.heldMs += ms;
  stepBits(opening, ms);
  if (opening.phase === "sealed") return stepTear(opening, ms, still);

  if (opening.phase === "opening") {
    if (opening.touch && !opening.touch.moved && opening.touch.heldMs >= HOLD_MS) opening.rushes = true;
    const before = opening.clock;
    const hurries = opening.rushes && !isInMoment(opening, timetable);
    if (hurries) hurryTo(opening, before + ms * RUSH, timetable);
    else opening.clock += ms;
    const heard = timetable.cues
      .filter(({ at, loud }) => at > before && at <= opening.clock && (loud || !hurries))
      .map(({ cue }) => cue);
    if (opening.clock < timetable.endsAt) return heard;
    enter(opening, "shown");
    return [...heard, "shown"];
  }

  if (opening.phase !== "boxing") return [];
  const { landsAt, endsAt } = timetable.box;
  const before = opening.clock;
  opening.clock += ms;
  if (opening.clock >= endsAt) {
    opening.phase = "done";
    return ["done"];
  }
  if (before === 0) return ["boxing"];
  return before < landsAt && opening.clock >= landsAt ? ["hop"] : [];
}
