import type { RingRule, Rules } from "./rules";
import { BOARD_NUMBERS, type Half, info, type Landing, type Segment, segmentFor } from "./segments";
import { dartsCharged, replay, threeDartAverage } from "./x01";

export interface PlayedMatch {
  id: string;
  rules: Rules;
  playerIds: string[];
  darts: Landing[];
  finishedAt: number;
}

export interface Turn {
  legId: string;
  at: number;
  playerId: string;
  darts: Segment[];
  halves: (Half | null)[];
  before: number;
  scored: number;
  charged: number;
  bust: boolean;
  checkout: boolean;
  scoring: boolean;
  atDouble: boolean;
}

export interface Leg {
  id: string;
  matchId: string;
  at: number;
  start: number;
  out: RingRule;
  playerIds: string[];
  winnerId: string | null;
  turns: Turn[];
}

export interface Evening {
  id: string;
  at: number;
  legs: Leg[];
  openLegs: Leg[];
}

const HOUR = 60 * 60 * 1000;
const EVENING_GAP = 5 * HOUR;
const RECENT_EVENINGS = 10;
const SCORING_ABOVE = 170;
const ENOUGH_FOR_SCORING = 100;
export const ENOUGH_FOR_A_DOT = 30;
const ENOUGH_FOR_A_LINE = 5;
export const ENOUGH_SHOTS = 50;
export const ENOUGH_SHARED_LEGS = 10;

function legsOf(match: PlayedMatch): { legs: Leg[]; openLegs: Leg[] } {
  const { rules, playerIds } = match;
  const state = replay(
    rules,
    playerIds.length,
    match.darts.map((dart) => dart.segment),
  );
  const legs: Leg[] = [];
  let thrown = 0;
  for (const visit of state.visits) {
    const id = `${match.id}_${visit.leg}`;
    legs[visit.leg] ??= {
      id,
      matchId: match.id,
      at: match.finishedAt,
      start: rules.start,
      out: rules.out,
      playerIds,
      winnerId: playerIds[state.legs[visit.leg]?.winner ?? -1] ?? null,
      turns: [],
    };
    const end = thrown + visit.darts.length;
    const darts = state.darts.slice(thrown, end);
    const halves = match.darts.slice(thrown, end).map((dart) => dart.half);
    thrown = end;
    legs[visit.leg]?.turns.push({
      legId: id,
      at: match.finishedAt,
      playerId: playerIds[visit.player] ?? "",
      darts: visit.darts,
      halves,
      before: visit.scoreBefore,
      scored: visit.scored,
      charged: dartsCharged(visit),
      bust: visit.bust,
      checkout: visit.checkout,
      scoring: rules.in === "straight" && visit.scoreBefore > SCORING_ABOVE,
      atDouble:
        rules.out === "double" &&
        (visit.checkout || darts.some((d, i) => d.atFinish && (d.scoreBefore !== 50 || i === 2))),
    });
  }
  return { legs: legs.slice(0, state.legs.length), openLegs: legs.slice(state.legs.length) };
}

export function groupEvenings(matches: readonly PlayedMatch[]): Evening[] {
  const evenings: Evening[] = [];
  let last = Number.NEGATIVE_INFINITY;
  for (const match of [...matches].sort((a, b) => a.finishedAt - b.finishedAt)) {
    const { legs, openLegs } = legsOf(match);
    if (legs.length + openLegs.length === 0) continue;
    const tonight = evenings.at(-1);
    if (tonight && match.finishedAt - last <= EVENING_GAP) {
      tonight.legs.push(...legs);
      tonight.openLegs.push(...openLegs);
    } else {
      evenings.push({ id: match.id, at: match.finishedAt, legs, openLegs });
    }
    last = match.finishedAt;
  }
  return evenings;
}

export const allLegs = (evening: Evening) => [...evening.legs, ...evening.openLegs];

export const playersIn = (evening: Evening): string[] => [...new Set(allLegs(evening).flatMap((l) => l.playerIds))];

export function findLeg(evenings: readonly Evening[], legId: string) {
  for (const evening of evenings) {
    const leg = allLegs(evening).find((l) => l.id === legId);
    if (leg) return { evening, leg };
  }
  return undefined;
}

export function eveningsOf(evenings: readonly Evening[], ...playerIds: string[]): Evening[] {
  return evenings.filter((e) => allLegs(e).some((l) => playerIds.every((id) => l.playerIds.includes(id))));
}

export const recentEvenings = (evenings: readonly Evening[], ...playerIds: string[]): Evening[] =>
  eveningsOf(evenings, ...playerIds).slice(-RECENT_EVENINGS);

export const legsWith = (evenings: readonly Evening[], ...playerIds: string[]): Leg[] =>
  evenings.flatMap((e) => e.legs.filter((l) => playerIds.every((id) => l.playerIds.includes(id))));

export const legsWonBy = (legs: readonly Leg[], playerId: string): number =>
  legs.filter((l) => l.winnerId === playerId).length;

export const turnsIn = (legs: readonly Leg[], playerId: string): Turn[] =>
  legs.flatMap((l) => l.turns.filter((turn) => turn.playerId === playerId));

export const winningDarts = (leg: Leg): Segment[] => (leg.winnerId && turnsIn([leg], leg.winnerId).at(-1)?.darts) || [];

export const turnsOf = (evenings: readonly Evening[], playerId: string): Turn[] =>
  turnsIn(evenings.flatMap(allLegs), playerId);

const sum = (values: number[]) => values.reduce((total, v) => total + v, 0);
export const chargedIn = (turns: readonly Turn[]) => sum(turns.map((turn) => turn.charged));

export function average(turns: readonly Turn[]): number | null {
  const darts = chargedIn(turns);
  return darts ? threeDartAverage(sum(turns.map((turn) => turn.scored)), darts) : null;
}

export const scoringTurns = (turns: readonly Turn[]) => turns.filter((turn) => turn.scoring);

export function scoring(turns: readonly Turn[], enough = ENOUGH_FOR_SCORING): number | null {
  const scoringOnly = scoringTurns(turns);
  return chargedIn(scoringOnly) >= enough ? average(scoringOnly) : null;
}

export function finishing(turns: readonly Turn[]) {
  const shots = turns.filter((turn) => turn.atDouble);
  return { shots: shots.length, hits: shots.filter((turn) => turn.checkout).length };
}

export const TURN_BANDS = ["0–19", "20–39", "40–59", "60–79", "80–99", "100+"] as const;

export const turnBands = (turns: readonly Turn[]): number[] =>
  TURN_BANDS.map((_, band) => turns.filter((turn) => Math.min(5, Math.floor(turn.scored / 20)) === band).length);

export const bestTurn = (turns: readonly Turn[]): Turn | undefined =>
  turns.reduce<Turn | undefined>((best, turn) => (turn.scored > (best?.scored ?? 0) ? turn : best), undefined);

export interface Landed {
  total: number;
  inner: number;
  outer: number;
}

export function dartsLanded(turns: readonly Turn[]): Map<Segment, Landed> {
  const landed = new Map<Segment, Landed>();
  for (const { darts, halves } of turns) {
    for (const [i, segment] of darts.entries()) {
      const field = landed.get(segment) ?? { total: 0, inner: 0, outer: 0 };
      const half = halves[i];
      landed.set(segment, { ...field, total: field.total + 1, ...(half && { [half]: field[half] + 1 }) });
    }
  }
  return landed;
}

export function heatOf(landed: Map<Segment, Landed>, { segment, half }: Landing): number {
  const field = landed.get(segment);
  if (!field) return 0;
  return half ? field[half] + (field.total - field.inner - field.outer) / 2 : field.total;
}

export const DOUBLES: readonly Segment[] = [...BOARD_NUMBERS.map((n) => segmentFor(n, 2)), "Bull"];

const lastDart = (turn: Turn): Segment => turn.darts.at(-1) ?? "Miss";

export const doubleFinishes = (turns: readonly Turn[]): Turn[] =>
  turns.filter((turn) => turn.checkout && info(lastDart(turn)).multiplier === 2);

export function collectedDoubles(turns: readonly Turn[]): Map<Segment, Turn[]> {
  const collected = new Map<Segment, Turn[]>();
  for (const turn of doubleFinishes(turns)) {
    const double = lastDart(turn);
    collected.set(double, [...(collected.get(double) ?? []), turn]);
  }
  return collected;
}

interface ShortestLeg {
  start: number;
  out: RingRule;
  darts: number;
  leg: Leg;
}

export function shortestLegs(legs: readonly Leg[], playerId: string): ShortestLeg[] {
  const best = new Map<string, ShortestLeg & { finished: number }>();
  for (const leg of legs) {
    const turns = turnsIn([leg], playerId);
    if (!turns.at(-1)?.checkout) continue;
    const key = `${leg.start} ${leg.out}`;
    const darts = chargedIn(turns);
    const known = best.get(key);
    const finished = (known?.finished ?? 0) + 1;
    best.set(
      key,
      known && known.darts <= darts ? { ...known, finished } : { start: leg.start, out: leg.out, darts, leg, finished },
    );
  }
  return [...best.values()].sort((a, b) => b.finished - a.finished);
}

export interface FormPoint {
  evening: Evening;
  value: number;
  rolling: number | null;
  over: number;
}

export function form(evenings: readonly Evening[], playerId: string): FormPoint[] {
  const own = eveningsOf(evenings, playerId);
  return own.flatMap((evening, i) => {
    const value = scoring(turnsOf([evening], playerId), ENOUGH_FOR_A_DOT);
    if (value === null) return [];
    const window = own.slice(Math.max(0, i + 1 - RECENT_EVENINGS), i + 1);
    const rolling = window.length < ENOUGH_FOR_A_LINE ? null : scoring(turnsOf(window, playerId));
    return [{ evening, value, rolling, over: window.length }];
  });
}

export function mostLegs(legs: readonly Leg[]): { playerIds: string[]; won: number } {
  const wins = new Map<string, number>();
  for (const { winnerId } of legs) if (winnerId) wins.set(winnerId, (wins.get(winnerId) ?? 0) + 1);
  const won = Math.max(0, ...wins.values());
  return { won, playerIds: [...wins].filter(([, n]) => n === won).map(([id]) => id) };
}

export const byLegsWon = (legs: readonly Leg[], playerIds: readonly string[]): string[] =>
  [...playerIds].sort((a, b) => legsWonBy(legs, b) - legsWonBy(legs, a));

export type Moment = { playerId: string; legId: string } & (
  | { kind: "firstLeg"; darts: Segment[] }
  | { kind: "finish"; points: number; darts: Segment[] }
  | { kind: "shortest"; start: number; out: RingRule; count: number }
  | { kind: "turn"; points: number; darts: Segment[] }
);

const MOMENT_ORDER: readonly Moment["kind"][] = ["firstLeg", "finish", "shortest", "turn"];
const ENOUGH_FOR_A_RECORD = 3;

function momentFor(
  now: readonly Leg[],
  past: readonly Evening[],
  earlierTonight: readonly Evening[],
  playerId: string,
): Moment | undefined {
  const turns = turnsIn(now, playerId);
  const earlier = [...past, ...earlierTonight];
  const earlierLegs = earlier.flatMap(allLegs);
  const earlierTurns = turnsOf(earlier, playerId);

  const won = now.find((l) => l.winnerId === playerId);
  if (won && past.length > 0 && legsWonBy(earlierLegs, playerId) === 0) {
    return { kind: "firstLeg", playerId, legId: won.id, darts: winningDarts(won) };
  }
  if (eveningsOf(past, playerId).length < ENOUGH_FOR_A_RECORD) return undefined;

  const finish = bestTurn(doubleFinishes(turns));
  const oldFinish = bestTurn(doubleFinishes(earlierTurns));
  if (finish && oldFinish && finish.scored > oldFinish.scored) {
    return { kind: "finish", playerId, legId: finish.legId, points: finish.scored, darts: finish.darts };
  }
  const oldShortest = shortestLegs(earlierLegs, playerId);
  const shortest = shortestLegs(now, playerId).find((s) =>
    oldShortest.some((old) => old.start === s.start && old.out === s.out && s.darts < old.darts),
  );
  if (shortest) {
    return {
      kind: "shortest",
      playerId,
      legId: shortest.leg.id,
      start: shortest.start,
      out: shortest.out,
      count: shortest.darts,
    };
  }
  const turn = bestTurn(turns);
  const oldTurn = bestTurn(earlierTurns);
  if (turn && oldTurn && turn.scored > oldTurn.scored) {
    return { kind: "turn", playerId, legId: turn.legId, points: turn.scored, darts: turn.darts };
  }
  return undefined;
}

export function moments(
  now: readonly Leg[],
  past: readonly Evening[],
  playerIds: readonly string[],
  earlierTonight: readonly Evening[] = [],
): Moment[] {
  return playerIds
    .flatMap((id) => momentFor(now, past, earlierTonight, id) ?? [])
    .sort((a, b) => MOMENT_ORDER.indexOf(a.kind) - MOMENT_ORDER.indexOf(b.kind))
    .slice(0, 3);
}

export function splitAtMatch(evenings: readonly Evening[], matchId: string) {
  const tonight = evenings.find((e) => allLegs(e).some((l) => l.matchId === matchId));
  if (!tonight) return undefined;
  const others = (legs: Leg[]) => legs.filter((l) => l.matchId !== matchId);
  return {
    tonight,
    match: allLegs(tonight).filter((l) => l.matchId === matchId),
    past: evenings.slice(0, evenings.indexOf(tonight)),
    earlierTonight: { ...tonight, legs: others(tonight.legs), openLegs: others(tonight.openLegs) },
  };
}
