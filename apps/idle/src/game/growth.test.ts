import { describe, expect, it } from "vitest";
import { big, fromLog10, gte, log10 } from "./big";
import { config, followerIds } from "./config";
import {
  affordableCount,
  levelIncome,
  milestoneProgress,
  milestonesReached,
  starMultiplierDigits,
  totalCost,
} from "./growth";
import { newGame } from "./state";
import { demandPrice, followerPrice } from "./view";

describe("growth", () => {
  it("derives the star multiplier from how treats turn into income", () => {
    const levels = 1e6;
    const levelCostDigits = levels * Math.log10(config.followerCostGrowth);
    const fromLevels = (log10(levelIncome("mouse", levels)) - Math.log10(levels)) / levelCostDigits;
    const fromDemands = Math.log10(config.demand.multiplier) / Math.log10(config.demand.costGrowth);
    expect(starMultiplierDigits / config.universe.digitsPerStar).toBeCloseTo(
      1 - fromLevels - fromDemands - config.nextLife.powerExponent,
      4,
    );
    expect(10 ** starMultiplierDigits).toBeCloseTo(8.225, 2);
  });

  it("doubles at 10 and every 25 levels, and twice on every hundredth", () => {
    expect([9, 10, 24, 25, 99, 100, 125].map(milestonesReached)).toEqual([0, 1, 1, 2, 4, 6, 7]);
  });

  it("measures the way from the last milestone to the next", () => {
    expect([0, 5, 10, 13, 25, 975, 990].map(milestoneProgress)).toEqual([0, 0.5, 0, 0.2, 0, 0, 0.6]);
  });

  it("prices a bulk purchase like single purchases", () => {
    const price = followerPrice(newGame(0, 1), "raccoon");
    const single = Array.from({ length: 30 }, (_, i) => 10 ** log10(totalCost(price, 5 + i, 1)));
    const sum = single.reduce((a, b) => a + b, 0);
    expect(10 ** log10(totalCost(price, 5, 30)) / sum).toBeCloseTo(1, 3);
  });

  it("finds the exact number of affordable levels, also for thousands at once", () => {
    for (const price of [...followerIds.map((id) => followerPrice(newGame(0, 1), id)), demandPrice(newGame(0, 1))])
      for (const owned of [0, 80, 9000])
        for (const digits of [3, 17, 400, 1e5]) {
          const budget = fromLog10(price.firstDigits + owned * Math.log10(price.growth) + digits);
          const count = affordableCount(price, owned, budget);
          expect(log10(totalCost(price, owned, count))).toBeLessThanOrEqual(log10(budget) + 1e-9);
          expect(gte(totalCost(price, owned, count + 1), budget)).toBe(true);
        }
    expect(affordableCount(followerPrice(newGame(0, 1), "mouse"), 0, big(14))).toBe(0);
  });
});
