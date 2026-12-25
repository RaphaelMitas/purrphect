import { describe, expect, it } from "vitest";
import { type Profile, play, profiles } from "./testing/bot";
import { expectBetween } from "./testing/expectBetween";

const DAYS = Number(process.env.PACING_DAYS ?? 180);

const median = (values: number[]) => values.toSorted((a, b) => a - b)[values.length >> 1] ?? Number.NaN;
const share = (count: number, all: unknown[]) => count / all.length;
const starsPerDay = (starDays: number[], from: number, to: number) =>
  starDays.filter((day) => day >= from && day < to).length / (to - from);

describe.each(profiles)("a %s player", (profile) => {
  const game = play(profile, DAYS);
  const [firstLife, ...laterLives] = game.lives;
  const settled = laterLives.slice(4);

  it("starts the second life after 25 to 90 active minutes, soon after the third form", () => {
    expectBetween(firstLife?.activeMinutes, 25, 90);
    expectBetween((firstLife?.evolvedAtMinutes[2] ?? 0) / (firstLife?.activeMinutes ?? 0), 0.6, 1);
  });

  it("meets the dog, the rabbit and the first star in the first days", () => {
    const { dog = Infinity, rabbit = Infinity } = game.unlockDays;
    expect(dog).toBeGreaterThanOrEqual(firstLife?.day ?? Infinity);
    expect(rabbit).toBeGreaterThan(dog + 0.5);
    expectBetween(game.starDays[0], 3, 10);
  });

  it("keeps collecting stars at a steady pace", () => {
    const ratio = starsPerDay(game.starDays, DAYS * 0.75, DAYS) / starsPerDay(game.starDays, 30, 90);
    expectBetween(ratio, 0.7, 1.5);
  });

  it("always has something to buy and nearly always evolves", () => {
    expect(game.visits.filter((visit) => visit.purchases === 0)).toEqual([]);
    expectBetween(share(game.visits.filter((visit) => visit.evolutions === 0).length, game.visits), 0, 0.15);
  });

  it("reaches all three forms in later lives, spread over the visit", () => {
    expectBetween(share(settled.filter((life) => life.evolvedAtMinutes.length === 3).length, settled), 0.9, 1);
    expectBetween(median(settled.map((life) => life.evolvedAtMinutes[0] ?? Infinity)), 0.5, 3);
    expectBetween(median(settled.map((life) => life.evolvedAtMinutes[2] ?? Infinity)), 2, 8);
  });
});

it("fills the album in three to four weeks, or eight for a casual player", { timeout: 30_000 }, () => {
  const lastRankDay = (profile: Profile) => play(profile, 60).allFormsOnDay[3];
  expectBetween(lastRankDay("core"), 21, 28);
  expectBetween(lastRankDay("casual"), 28, 56);
});
