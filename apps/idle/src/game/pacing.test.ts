import { describe, expect, it } from "vitest";
import { type Profile, play, profiles } from "./testing/bot";
import { expectBetween } from "./testing/expectBetween";

const DAYS = Number(process.env.PACING_DAYS ?? 120);

const median = (values: number[]) => values.toSorted((a, b) => a - b)[values.length >> 1] ?? Number.NaN;
const share = (count: number, all: unknown[]) => count / all.length;
const starsPerDay = (starDays: number[], from: number, to: number) =>
  starDays.filter((day) => day >= from && day < to).length / (to - from);

describe.each(profiles)("a %s player", (profile) => {
  const game = play(profile, DAYS);
  const [firstLife, ...laterLives] = game.lives;
  const settled = laterLives.slice(4);

  it("starts the second life after 15 to 90 active minutes, soon after the third form", () => {
    expectBetween(firstLife?.activeMinutes, 15, 90);
    expectBetween((firstLife?.evolvedAtMinutes[2] ?? 0) / (firstLife?.activeMinutes ?? 0), 0.7, 1);
  });

  it("meets the dog, the rabbit and the first star in the first days", () => {
    const { dog = Infinity, rabbit = Infinity } = game.unlockDays;
    expect(dog).toBeGreaterThanOrEqual(firstLife?.day ?? Infinity);
    expect(rabbit).toBeGreaterThan(dog + 0.5);
    expectBetween(game.starDays[0], 2, 10);
  });

  it("keeps collecting stars at a steady pace", () => {
    const ratio = starsPerDay(game.starDays, DAYS * 0.75, DAYS) / starsPerDay(game.starDays, 30, 90);
    expectBetween(ratio, 0.7, 1.5);
  });

  it("always has something to buy and nearly always evolves", () => {
    expect(game.visits.filter((visit) => visit.purchases === 0)).toEqual([]);
    expectBetween(share(game.visits.filter((visit) => visit.evolutions === 0).length, game.visits), 0, 0.15);
  });

  it("spreads the three forms over a life, early in the game and later", () => {
    const placeInLife = (lives: typeof laterLives, stage: number) =>
      median(lives.map((life) => (life.evolvedAtMinutes[stage] ?? life.minutes) / life.minutes));
    expectBetween(share(settled.filter((life) => life.evolvedAtMinutes.length === 3).length, settled), 0.9, 1);
    expectBetween(placeInLife(settled, 0), 0.05, 0.2);
    expectBetween(placeInLife(settled, 1), 0.25, 0.5);
    expectBetween(placeInLife(settled, 2), 0.55, 0.85);
    const early = laterLives.slice(0, 5);
    expectBetween(placeInLife(early, 0), 0.03, 0.25);
    expectBetween(placeInLife(early, 1), 0.2, 0.65);
    expectBetween(placeInLife(early, 2), 0.45, 1);
  });
});

it("carries somebody through one long evening", { timeout: 120_000 }, () => {
  const { lives } = play("oneEvening", 1);
  expectBetween(lives[0]?.activeMinutes, 180, 260);
  expect(lives.length).toBeGreaterThan(5);
  for (const life of lives.slice(1, 6)) expect(life.minutes).toBeLessThan(45);
  for (const life of lives.slice(6)) expect(life.minutes).toBeLessThan(60);
});

it("fills the album in three to four weeks, or eight for a casual player", { timeout: 120_000 }, () => {
  const lastRankDay = (profile: Profile) => play(profile, 60).allFormsOnDay[3];
  expectBetween(lastRankDay("core"), 21, 28);
  expectBetween(lastRankDay("casual"), 28, 56);
});
