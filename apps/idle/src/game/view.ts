import { add, type Big, big, ceil, floor, fromLog10, gte, log10, mul, sub, ZERO } from "./big";
import {
  config,
  type FollowerId,
  type FormId,
  followerIds,
  formIds,
  type PathId,
  type PlaceId,
  placeIds,
} from "./config";
import {
  affordableCount,
  levelIncome,
  milestoneAfter,
  milestonesReached,
  starMultiplierDigits,
  totalCost,
  treatDigitsPerMultiplierDigit,
} from "./growth";
import type { GameState } from "./state";

export type BuyAmount = 1 | 10 | "milestone" | "max";

export const currentPath = (state: GameState): PathId | null => config.forms[state.form].path;

export const nextForms = (form: FormId) => {
  const { path, stage } = config.forms[form];
  return formIds.filter((id) => config.forms[id].stage === stage + 1 && (!path || config.forms[id].path === path));
};

export const currentPlace = (state: GameState): PlaceId =>
  placeIds.findLast((id) => gte(state.treatsEver, big(config.places[id]))) ?? "alley";

export const formRank = (state: GameState, form: FormId) =>
  config.album.livesForRank.filter((lives) => state.livesAsForm[form] >= lives).length;

export const isCosmic = (state: GameState, form: FormId) => formRank(state, form) === config.album.livesForRank.length;

export const formsFound = (state: GameState) => formIds.filter((form) => state.livesAsForm[form] > 0).length;

const powerMultiplier = (state: GameState) => add(big(1), mul(state.purrPower, big(config.nextLife.bonusPerPower)));

export const albumRanks = (state: GameState) => formIds.reduce((sum, form) => sum + formRank(state, form), 0);

export function multipliers(state: GameState, permanent = 1) {
  return {
    demands: fromLog10(state.demands * Math.log10(config.demand.multiplier)),
    evolution: big(config.evolution.multiplier ** config.forms[state.form].stage),
    album: big(1 + albumRanks(state) * config.album.bonusPerRank),
    purrPower: powerMultiplier(state),
    stars: fromLog10(state.stars * starMultiplierDigits),
    permanent: big(permanent),
  };
}

export const totalMultiplier = (state: GameState, permanent = 1) =>
  Object.values(multipliers(state, permanent)).reduce(mul);

export const followerIncome = (state: GameState, id: FollowerId, level: number, permanent = 1) =>
  mul(levelIncome(id, level), totalMultiplier(state, permanent));

export const plainIncome = (state: GameState) =>
  followerIds.reduce((sum, id) => add(sum, levelIncome(id, state.followers[id])), ZERO);

export const income = (state: GameState, permanent = 1) => mul(plainIncome(state), totalMultiplier(state, permanent));

export const zoomiesMultiplier = (state: GameState) =>
  currentPath(state) === "wild" ? config.paths.wild.zoomiesMultiplier : config.zoomies.multiplier;

export const zoomiesBoost = (state: GameState) => (state.zoomiesSeconds > 0 ? zoomiesMultiplier(state) : 1);

export const currentIncome = (state: GameState, permanent = 1) =>
  mul(income(state, permanent), big(zoomiesBoost(state)));

export function followerUnlocked(state: GameState, id: FollowerId) {
  const { lives, place } = config.followers[id].needs;
  return state.livesFinished >= lives && gte(state.treatsEver, big(config.places[place]));
}

export const nextMilestone = (state: GameState, id: FollowerId) => milestoneAfter(state.followers[id]);

export const nextMilestoneMultiplier = (state: GameState, id: FollowerId) =>
  config.milestones.multiplier **
  (milestonesReached(nextMilestone(state, id)) - milestonesReached(state.followers[id]));

export const followerPrice = (id: FollowerId) => ({
  firstDigits: Math.log10(config.followers[id].cost),
  growth: config.followerCostGrowth,
});

export function followerCost(state: GameState, id: FollowerId, amount: BuyAmount): { levels: number; cost: Big } {
  const owned = state.followers[id];
  const costOf = (levels: number) => ({ levels, cost: totalCost(followerPrice(id), owned, levels) });
  if (amount === "milestone") return costOf(nextMilestone(state, id) - owned);
  if (amount !== "max") return costOf(amount);
  const most = costOf(Math.max(1, affordableCount(followerPrice(id), owned, add(state.treats, big(1)))));
  return most.levels > 1 && !gte(state.treats, most.cost) ? costOf(most.levels - 1) : most;
}

export const demandPrice = (state: GameState) => ({
  firstDigits: Math.log10(
    config.demand.cost / (currentPath(state) === "mystic" ? config.paths.mystic.demandDiscount : 1),
  ),
  growth: config.demand.costGrowth,
});

export const demandCost = (state: GameState) => totalCost(demandPrice(state), state.demands, 1);

export function evolutionGoal(state: GameState): Big | null {
  const { firstLifeGoals, laterGoals, youngLifeDiscount, digitsForHigherLevels } = config.evolution;
  const goal = (state.livesFinished === 0 ? firstLifeGoals : laterGoals)[config.forms[state.form].stage];
  if (goal === undefined) return null;
  if (state.livesFinished === 0) return big(goal);
  const startDigits = log10(powerMultiplier(state)) + state.stars * starMultiplierDigits;
  const strongerStart = startDigits * treatDigitsPerMultiplierDigit;
  const higherLevels = digitsForHigherLevels * Math.log10(1 + startDigits);
  const youngLife = Math.max(0, youngLifeDiscount.digits - youngLifeDiscount.lostPerStartDigit * startDigits);
  return fromLog10(Math.log10(goal) + strongerStart + higherLevels - youngLife);
}

export function canEvolve(state: GameState) {
  const goal = evolutionGoal(state);
  return goal !== null && gte(state.treatsThisLife, goal);
}

const powerOffsetDigits = Math.log10(config.nextLife.treatsPerPower) * config.nextLife.powerExponent;

export const powerForTreats = (treats: Big) =>
  floor(fromLog10(log10(treats) * config.nextLife.powerExponent - powerOffsetDigits));

export const treatsForPower = (power: Big) =>
  fromLog10((log10(power) + powerOffsetDigits) / config.nextLife.powerExponent);

export const secondsUntilNextLife = (state: GameState) =>
  state.livesFinished === 0 ? 0 : Math.max(0, config.nextLife.minSeconds - state.secondsThisLife);

export const nextLifePower = ({ purrPower }: GameState) =>
  purrPower.m === 0 ? big(config.nextLife.firstPower) : ceil(mul(purrPower, big(config.nextLife.minPowerGrowth)));

export function powerAfterLife(state: GameState): Big {
  const reached = powerForTreats(state.treatsThisUniverse);
  const least = nextLifePower(state);
  return gte(reached, least) ? reached : least;
}

export const nextLifeTreats = (state: GameState) =>
  sub(treatsForPower(nextLifePower(state)), sub(state.treatsThisUniverse, state.treatsThisLife));

export const canStartNextLife = (state: GameState) =>
  secondsUntilNextLife(state) === 0 && gte(powerForTreats(state.treatsThisUniverse), nextLifePower(state));

export const nextStarTreats = ({ stars }: GameState) =>
  fromLog10(config.universe.firstStarDigits + stars * config.universe.digitsPerStar);

export const powerAfterUniverse = (state: GameState) =>
  floor(fromLog10(Math.max(0, log10(state.purrPower) - config.universe.powerDigitsLost)));

export function newUniverseGain(state: GameState) {
  const { firstStarDigits, digitsPerStar } = config.universe;
  const reached = Math.floor((log10(state.treatsThisLife) - firstStarDigits) / digitsPerStar) + 1;
  return Math.max(0, reached - state.stars);
}

export const canStartNewUniverse = (state: GameState) =>
  state.livesFinished > 0 && secondsUntilNextLife(state) === 0 && newUniverseGain(state) > 0;
