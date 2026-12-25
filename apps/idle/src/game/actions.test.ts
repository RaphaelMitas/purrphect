import { describe, expect, it } from "vitest";
import { buyDemand, buyFollower, evolve, newUniverse, nextLife, pet } from "./actions";
import { type Big, big, fromLog10, gte, log10, mul, toNumber, ZERO } from "./big";
import { config } from "./config";
import { type GameState, newGame } from "./state";
import { demandsOpen } from "./systems";
import {
  canEvolve,
  currentPlace,
  demandCost,
  evolutionGoal,
  followerCost,
  followerUnlocked,
  formRank,
  income,
  isCosmic,
  multipliers,
  newUniverseGain,
  nextMilestoneMultiplier,
  powerForTreats,
  secondsUntilNextLife,
  totalMultiplier,
} from "./view";

const gameWith = (changes: Partial<GameState>): GameState => ({ ...newGame(0), ...changes });
const lifeWorth = (treats: Big) => ({ treats, treatsThisLife: treats, treatsThisUniverse: treats, treatsEver: treats });

describe("buying", () => {
  it("takes the price and adds the levels", () => {
    const state = buyFollower(gameWith({ treats: big(20) }), "mouse", 1);
    expect(state.followers.mouse).toBe(1);
    expect(state.treats).toEqual(big(5));
  });

  it("buys up to the next milestone", () => {
    const state = gameWith({ treats: big(1e6), followers: { ...newGame(0).followers, mouse: 12 } });
    expect(buyFollower(state, "mouse", "milestone").followers.mouse).toBe(25);
  });

  it("never overdraws with max and leaves less than one more level", () => {
    for (let digits = 1.3; digits < 60; digits += 0.37) {
      const state = buyFollower(gameWith({ treats: fromLog10(digits) }), "pigeon", "max");
      expect(state.treats.m).toBeGreaterThanOrEqual(0);
      expect(gte(state.treats, mul(followerCost(state, "pigeon", 1).cost, big(1.001)))).toBe(false);
    }
  });

  it("returns the same object when something is not allowed", () => {
    const poor = newGame(0);
    const rich = gameWith({ treats: big(1e30) });
    expect(buyFollower(poor, "mouse", "max")).toBe(poor);
    expect(buyFollower(rich, "dog", 1)).toBe(rich);
    expect(buyDemand(poor)).toBe(poor);
    expect(evolve(poor, "wild")).toBe(poor);
    expect(nextLife(poor)).toBe(poor);
    expect(newUniverse(poor)).toBe(poor);
  });

  it("opens dogs in the second life and rabbits on the moon", () => {
    const secondLife = gameWith({ livesFinished: 1, treatsEver: big(1e14) });
    expect(followerUnlocked(secondLife, "dog")).toBe(true);
    expect(followerUnlocked(secondLife, "rabbit")).toBe(false);
    expect(followerUnlocked({ ...secondLife, treatsEver: big(1e18) }, "rabbit")).toBe(true);
  });
});

describe("what the player sees", () => {
  it("opens demands at a tenth of the first price and never closes them again", () => {
    expect(demandsOpen(gameWith({ treatsEver: big(2499) }))).toBe(false);
    const open = gameWith({ ...lifeWorth(big(1e15)), treats: ZERO });
    expect(demandsOpen(gameWith({ treatsEver: big(2500) }))).toBe(true);
    expect(demandsOpen(nextLife(open))).toBe(true);
  });

  it("announces four times the income for every hundredth level", () => {
    const multiplierAt = (mouse: number) =>
      nextMilestoneMultiplier(gameWith({ followers: { ...newGame(0).followers, mouse } }), "mouse");
    expect([0, 9, 10, 74, 75, 99, 100].map(multiplierAt)).toEqual([2, 2, 2, 2, 4, 4, 2]);
  });
});

describe("petting", () => {
  it("starts Zoomies when the cat has purred enough", () => {
    const almost = gameWith({ purr: config.zoomies.purrNeeded - 1 });
    const { state, zoomies } = pet(almost);
    expect(zoomies).toBe(true);
    expect(state).toMatchObject({ purr: 0, zoomiesSeconds: config.zoomies.seconds });
    const during = pet(state);
    expect(during).toMatchObject({ zoomies: false, state: { purr: 0 } });
    expect(toNumber(during.gain)).toBeCloseTo(config.zoomies.multiplier * toNumber(totalMultiplier(state)), 9);
  });

  it("ignores an autoclicker beyond the limit", () => {
    let state = newGame(0);
    for (let i = 0; i < 1000; i++) state = pet(state).state;
    expect(toNumber(state.treats)).toBeCloseTo(config.petting.maxPerSecond * toNumber(totalMultiplier(state)), 9);
    expect(pet(state).state).toBe(state);
  });
});

describe("evolving", () => {
  const ready = gameWith(lifeWorth(big(1e13)));

  it("needs a path the first time and keeps it", () => {
    expect(evolve(ready)).toBe(ready);
    const scruff = evolve(ready, "wild");
    expect(scruff.form).toBe("scruff");
    expect(evolve(scruff, "cosy").form).toBe("lynx");
  });

  it("doubles income and ends with the third form", () => {
    const eclipse = [1, 2, 3].reduce<GameState>((state) => evolve(state, "mystic"), gameWith(lifeWorth(big(1e15))));
    expect(eclipse.form).toBe("eclipse");
    expect(multipliers(eclipse).evolution).toEqual(big(8));
    expect(evolutionGoal(eclipse)).toBeNull();
    expect(canEvolve(eclipse)).toBe(false);
  });

  it("makes demands cheaper for a mystic cat", () => {
    const { demandDiscount } = config.paths.mystic;
    expect(demandCost(evolve(ready, "mystic"))).toEqual(big(config.demand.cost / demandDiscount));
  });

  it("raises the rank of a form with the lives spent in it", () => {
    const afterLives = (lives: number) => gameWith({ livesAsForm: { ...newGame(0).livesAsForm, loaf: lives } });
    const [first, second, third, last] = config.album.livesForRank;
    expect([0, first, second, third, last].map((lives) => formRank(afterLives(lives ?? 0), "loaf"))).toEqual([
      0, 1, 2, 3, 4,
    ]);
    expect(isCosmic(afterLives(last ?? 0), "loaf")).toBe(true);
    expect(isCosmic(afterLives(third ?? 0), "loaf")).toBe(false);
  });
});

describe("starting over", () => {
  const grown = gameWith({
    ...lifeWorth(big(1e15)),
    followers: { ...newGame(0).followers, mouse: 80, human: 20 },
    demands: 4,
    secondsThisLife: 4000,
  });

  it("clears the life, keeps what was earned and gives one free mouse", () => {
    const evolved = evolve(grown, "cosy");
    const reborn = nextLife(evolved);
    expect(reborn).toMatchObject({ treats: ZERO, demands: 0, form: "kitten", livesFinished: 1, secondsThisLife: 0 });
    expect(reborn.followers).toEqual({ ...newGame(0).followers, mouse: 1 });
    expect(reborn.livesAsForm).toMatchObject({ kitten: 2, loaf: 1 });
    expect(reborn.purrPower).toEqual(powerForTreats(evolved.treatsThisUniverse));
    expect(currentPlace(reborn)).toBe(currentPlace(evolved));
    expect(gte(income(reborn), big(3))).toBe(true);
  });

  it("counts the power of a second life from all treats instead of adding it twice", () => {
    const second = nextLife({ ...nextLife(grown), treatsThisUniverse: big(1e25), secondsThisLife: 1200 });
    expect(second.purrPower).toEqual(powerForTreats(big(1e25)));
  });

  it("allows one life every twenty minutes", () => {
    const early = { ...nextLife(grown), treatsThisUniverse: big(1e25), secondsThisLife: 1199 };
    expect(secondsUntilNextLife(early)).toBe(1);
    expect(nextLife(early)).toBe(early);
    expect(nextLife({ ...early, secondsThisLife: 1200 }).livesFinished).toBe(2);
  });

  it("pays every star reached at once and keeps a thousandth of the power", () => {
    const state = gameWith({
      ...lifeWorth(fromLog10(33)),
      livesFinished: 5,
      secondsThisLife: 1e5,
      purrPower: big(1e6),
    });
    expect(newUniverseGain(state)).toBe(3);
    const reborn = newUniverse(state);
    expect(reborn.stars).toBe(3);
    expect(log10(reborn.purrPower)).toBeCloseTo(3, 9);
    expect(powerForTreats(reborn.treatsThisUniverse)).toEqual(reborn.purrPower);
  });
});
