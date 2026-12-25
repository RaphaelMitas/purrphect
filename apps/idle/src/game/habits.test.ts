import { describe, expect, it } from "vitest";
import { log10 } from "./big";
import { pathIds } from "./config";
import { type Player, play } from "./testing/bot";
import { expectBetween } from "./testing/expectBetween";

const DAYS = 60;

describe.each(["casual", "core"] as const)("a %s player with other habits", { timeout: 120_000 }, (profile) => {
  const starsWith = (changes: Partial<Player>) => play(profile, DAYS, changes).starDays.length;
  const usual = starsWith({});

  it("gains little from starting over as often as allowed", () => {
    expectBetween(starsWith({ resetWhenPaybackSeconds: 0 }) / usual, 0.8, 1.35);
  });

  it("is faster with the permanent double, but not in another league", () => {
    expectBetween(starsWith({ permanentFromDay: 1 }) / usual, 1, 1.75);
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
