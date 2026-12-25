import { type Big, floor, fromLog10, log10 } from "./big";
import { config, type FollowerId } from "./config";

export const milestonesReached = (level: number) =>
  (level >= config.milestones.first ? 1 : 0) +
  Math.floor(level / config.milestones.every) +
  Math.floor(level / config.milestones.doubledEvery);

export function milestoneAfter(level: number) {
  const { first, every } = config.milestones;
  return level < first ? first : (Math.floor(level / every) + 1) * every;
}

export function milestoneProgress(level: number) {
  const { first, every } = config.milestones;
  const last = level < first ? 0 : Math.max(first, Math.floor(level / every) * every);
  return (level - last) / (milestoneAfter(level) - last);
}

export const levelIncome = (id: FollowerId, level: number): Big =>
  fromLog10(
    Math.log10(level * config.followers[id].treatsPerSecond) +
      milestonesReached(level) * Math.log10(config.milestones.multiplier),
  );

type Price = { firstDigits: number; growth: number };

export function totalCost({ firstDigits, growth }: Price, owned: number, count: number): Big {
  const growthDigits = Math.log10(growth);
  const grownDigits = count * growthDigits;
  const sumDigits = grownDigits > 15 ? grownDigits : Math.log10(10 ** grownDigits - 1);
  return floor(fromLog10(firstDigits + owned * growthDigits + sumDigits - Math.log10(growth - 1)));
}

export function affordableCount({ firstDigits, growth }: Price, owned: number, budget: Big): number {
  const growthDigits = Math.log10(growth);
  const budgetDigits = log10(budget) - firstDigits - owned * growthDigits + Math.log10(growth - 1);
  const grownDigits = budgetDigits > 15 ? budgetDigits : Math.log10(10 ** budgetDigits + 1);
  return Math.floor(grownDigits / growthDigits);
}

const tenfoldShare = (multiplier: number, costFactorDigits: number) => Math.log10(multiplier) / costFactorDigits;

const { milestones, demand, nextLife, universe } = config;
const levelsPerPeriod = milestones.doubledEvery;
const milestonesPerPeriod = levelsPerPeriod / milestones.every + 1;

const incomeGrowthInALife =
  tenfoldShare(milestones.multiplier ** milestonesPerPeriod, levelsPerPeriod * Math.log10(config.followerCostGrowth)) +
  tenfoldShare(demand.multiplier, Math.log10(demand.costGrowth));

const slack = 1 - incomeGrowthInALife - nextLife.powerExponent;

export const starMultiplierDigits = slack * universe.digitsPerStar;

export const treatDigitsPerMultiplierDigit = 1 / (1 - incomeGrowthInALife);
