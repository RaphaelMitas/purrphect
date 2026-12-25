import { describe, expect, it } from "vitest";
import { nextLife } from "./actions";
import { advance } from "./advance";
import { type Big, big, div, fromLog10, toNumber } from "./big";
import { config, type FollowerId, followerIds } from "./config";
import { type GameState, newGame } from "./state";
import { change, followers, gameWith, lifeWorth } from "./testing/gameWith";
import { demandCost, evolutionGoal, followerIncome, zoomiesLength } from "./view";

const ratio = (a: Big, b: Big) => toNumber(div(a, b));
const household = gameWith({
  followers: followers({ mouse: 1, pigeon: 1, raccoon: 1, human: 1, dog: 1, rabbit: 1 }),
});
const without = (id: FollowerId) => change(household, { followers: { ...household.life.followers, [id]: 0 } });
const earnedIn = (state: GameState, seconds: number, away = false) =>
  toNumber(advance(state, seconds, 1, away).life.treats) - toNumber(state.life.treats);

describe("roles", () => {
  it("make mice stronger for every other kind", () => {
    const alone = gameWith({ followers: followers({ mouse: 1 }) });
    const { mousePerOtherKind } = config.roles;
    expect(ratio(followerIncome(household, "mouse", 1), followerIncome(alone, "mouse", 1))).toBeCloseTo(
      mousePerOtherKind ** 5,
      9,
    );
  });

  it("make demands cheaper with a pigeon and Zoomies longer with a rabbit", () => {
    expect(ratio(demandCost(newGame(0, 1)), demandCost(household))).toBeCloseTo(config.roles.pigeonDiscount, 9);
    expect(zoomiesLength(household) - zoomiesLength(without("rabbit"))).toBe(config.roles.rabbitZoomiesSeconds);
  });

  it("send raccoons out at night", () => {
    const raccoon = gameWith({ followers: followers({ raccoon: 1 }) });
    expect(earnedIn(raccoon, 60, true) / earnedIn(raccoon, 60)).toBeCloseTo(config.roles.raccoonAway, 9);
  });

  it("let the dog help only humans and rabbits", () => {
    const helped = followerIds.filter(
      (id) =>
        ratio(followerIncome(household, id, 1), followerIncome(without("dog"), id, 1)) === config.roles.dogNeighbours,
    );
    expect(helped).toEqual(["human", "rabbit"]);
  });

  it("let the human pat her while the player only watches, without using up the player's pets", () => {
    const tired = change(household, {}, { petsAllowed: 0 });
    expect(advance(tired, 10).life.purr).toBe(10);
    expect(advance(tired, 10)).toMatchObject({ forever: { petsAllowed: config.petting.maxPerSecond } });
    expect(advance(tired, 10, 1, true).life.purr).toBe(0);
  });
});

describe("pairs", () => {
  const level = config.pairs.level;
  const team = (some: Partial<Record<FollowerId, number>>, zoomiesSeconds = 0) =>
    gameWith({ followers: followers(some), zoomiesSeconds });

  it("start when both animals reach the level", () => {
    const pigeons = (mouse: number) => followerIncome(team({ mouse, pigeon: level, human: 1 }), "pigeon", level);
    expect(ratio(pigeons(level), pigeons(level - 1))).toBeCloseTo(config.roles.mousePerOtherKind ** 2, 9);
  });

  it("bring raccoons, dogs and rabbits out during Zoomies once both reach the level", () => {
    const boosts = (raccoon: number, human: number, dog: number, rabbit: number) => {
      const some = { mouse: 1, pigeon: 1, raccoon, human, dog, rabbit };
      return followerIds.map((id) =>
        ratio(followerIncome(team(some, 5), id, some[id]), followerIncome(team(some), id, some[id])),
      );
    };
    const { raccoonAway } = config.roles;
    const { chaseMultiplier } = config.pairs;
    const close = (values: number[]) => values.map((value) => expect.closeTo(value, 9));
    expect(boosts(level, level, level, level)).toEqual(close([1, 1, raccoonAway, 1, chaseMultiplier, chaseMultiplier]));
    expect(boosts(level - 1, level, level - 1, level)).toEqual(close([1, 1, 1, 1, 1, 1]));
    expect(boosts(level, level - 1, level, level - 1)).toEqual(close([1, 1, 1, 1, 1, 1]));
  });
});

describe("the goals of a life", () => {
  const { startingGoalDigits, shareOfLife } = config.evolution;
  const goalsAfter = (evolvedAtSeconds: number[], goalDigits = startingGoalDigits) =>
    nextLife(
      lifeWorth(
        big(1e20),
        { form: "household", secondsThisLife: 1e5, secondsWatched: 1000, evolvedAtSeconds },
        { livesFinished: 3, goalDigits },
      ),
    ).forever.goalDigits;

  it("stay where forms were reached at the wanted share of the last life", () => {
    const reached = shareOfLife.map((share) => share * 1000);
    expect(goalsAfter(reached)).toEqual(startingGoalDigits.map((digits) => expect.closeTo(digits, 9)));
  });

  it("stay when nobody knows when a form was reached", () => {
    expect(goalsAfter([0, 0, 0])).toEqual(startingGoalDigits);
  });

  it("rise for forms that came too early and fall for those that came late or never", () => {
    const [first = 0, second = 0, third = 0] = goalsAfter([10, 900]);
    expect(first).toBeGreaterThan(startingGoalDigits[0] ?? 0);
    expect(second).toBeLessThan(startingGoalDigits[1] ?? 0);
    expect(third).toBeLessThan(startingGoalDigits[2] ?? 0);
  });

  it("never fall below nothing for somebody who never evolves", () => {
    expect(goalsAfter([], [0.3, 0.6, 0.9]).every((digits) => digits > 0)).toBe(true);
  });

  it("do not move while the life lasts, but grow with the strength it starts with", () => {
    const born = nextLife(lifeWorth(big(1e20)));
    const richer = change(born, {}, { purrPower: fromLog10(9), stars: 4 });
    expect(evolutionGoal(richer)).toEqual(evolutionGoal(born));
    const stronger = nextLife(lifeWorth(big(1e25)));
    expect(ratio(evolutionGoal(stronger) ?? big(0), evolutionGoal(born) ?? big(1))).toBeGreaterThan(10);
  });
});
