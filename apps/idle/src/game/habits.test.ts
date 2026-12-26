import { describe, expect, it } from "vitest";
import { log10 } from "./big";
import { pathIds } from "./config";
import { findsBonus, openParcel } from "./parcels";
import { newGame } from "./state";
import { type Player, play } from "./testing/bot";
import { expectBetween } from "./testing/expectBetween";
import { change } from "./testing/gameWith";

const DAYS = 60;

const bonusSum = (seed: number) => {
  let state = newGame(0, seed);
  let sum = 0;
  for (let i = 0; i < 60; i++) {
    state = openParcel(change(state, {}, { parcelsWaiting: 1 }))?.state ?? state;
    sum += findsBonus(state);
  }
  return sum;
};
const seedsByLuck = Array.from({ length: 200 }, (_, seed) => ({ seed, sum: bonusSum(seed) }))
  .sort((a, b) => a.sum - b.sum)
  .map(({ seed }) => seed);

describe.each(["casual", "core"] as const)("a %s player with other habits", { timeout: 120_000 }, (profile) => {
  const starsWith = (changes: Partial<Player>) => play(profile, DAYS, changes).starDays.length;
  const usual = starsWith({});

  it("gains little from starting over as often as allowed", () => {
    expectBetween(starsWith({ resetWhenPaybackSeconds: 0 }) / usual, 0.8, 1.35);
  });

  it("is faster with the permanent double, but not in another league", () => {
    expectBetween(starsWith({ permanentFromDay: 1 }) / usual, 1, 1.75);
  });

  it("is neither held back by bad luck nor carried away by good luck", () => {
    const [unlucky = 0, lucky = 0] = [seedsByLuck.at(0), seedsByLuck.at(-1)];
    expectBetween(starsWith({ seed: unlucky }) / usual, 0.9, 1.1);
    expectBetween(starsWith({ seed: lucky }) / usual, 0.9, 1.1);
  });

  it("finds all three paths worth living", () => {
    const digits = pathIds.map((path) => log10(play(profile, DAYS, { path }).state.forever.treatsEver));
    expect(Math.min(...digits) / Math.max(...digits)).toBeGreaterThan(0.85);
  });

  it("runs dry after a few days without ever starting over", () => {
    const { visits } = play(profile, 10, { resetWhenPaybackSeconds: Infinity });
    expectBetween(visits.find((visit) => visit.purchases === 0)?.day, 2, 9);
  });
});
