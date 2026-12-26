import { add, type Big, big, ceil, floor, fromLog10, gte, log10, mul, sub, ZERO } from "./big";
import {
  config,
  type FollowerId,
  type FormId,
  followerIds,
  formIds,
  type PairId,
  type PathId,
  type PlaceId,
  placeIds,
  type TrickId,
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
import { findsBonus } from "./parcels";
import { roomOpen } from "./rooms";
import type { GameState } from "./state";

export type BuyAmount = 1 | 10 | "milestone" | "max";

export const currentPath = (state: GameState): PathId | null => config.forms[state.life.form].path;

export const wears = ({ life }: GameState, trick: TrickId) => life.tricks.includes(trick);

const giftOf =
  (path: PathId, without: number, full: number) =>
  (state: GameState, chosen = currentPath(state)) => {
    if (chosen === path) return full;
    const remembered = wears(state, "oldHabits") && state.life.oldPath === path;
    return remembered ? without + (full - without) * config.tricks.oldHabits.shareOfGift : without;
  };

export const awayMultiplier = giftOf("cosy", 1, config.paths.cosy.awayMultiplier);

export const petStrength = giftOf("wild", 1, config.paths.wild.petStrength);

const zoomiesGift = giftOf("wild", config.zoomies.multiplier, config.paths.wild.zoomiesMultiplier);

export const demandDiscount = giftOf("mystic", 1, config.paths.mystic.demandDiscount);

export const nextForms = (form: FormId) => {
  const { path, stage } = config.forms[form];
  return formIds.filter((id) => config.forms[id].stage === stage + 1 && (!path || config.forms[id].path === path));
};

export const currentPlace = (state: GameState): PlaceId =>
  placeIds.findLast((id) => gte(state.forever.treatsEver, big(config.places[id]))) ?? "alley";

export const formRank = (state: GameState, form: FormId) =>
  config.album.livesForRank.filter((lives) => state.forever.livesAsForm[form] >= lives).length;

export const isCosmic = (state: GameState, form: FormId) => formRank(state, form) === config.album.livesForRank.length;

export const formsFound = (state: GameState) => formIds.filter((form) => state.forever.livesAsForm[form] > 0).length;

const powerMultiplier = (state: GameState) =>
  add(big(1), mul(state.forever.purrPower, big(config.nextLife.bonusPerPower)));

export const albumRanks = (state: GameState) => formIds.reduce((sum, form) => sum + formRank(state, form), 0);

export function multipliers(state: GameState, permanent = 1) {
  return {
    demands: fromLog10(state.life.demands * Math.log10(config.demand.multiplier)),
    evolution: big(config.evolution.multiplier ** config.forms[state.life.form].stage),
    finds: big(findsBonus(state)),
    purrPower: powerMultiplier(state),
    stars: fromLog10(state.forever.stars * starMultiplierDigits),
    permanent: big(permanent),
  };
}

export const totalMultiplier = (state: GameState, permanent = 1) =>
  Object.values(multipliers(state, permanent)).reduce(mul);

export function strengthDigits(state: GameState) {
  const { finds, purrPower, stars } = multipliers(state);
  return log10(mul(mul(finds, purrPower), stars));
}

export const works = ({ life }: GameState, id: FollowerId) => life.followers[id] > 0;

export const paired = ({ life }: GameState, pair: PairId) =>
  config.pairs.animals[pair].every((id) => life.followers[id] >= config.pairs.level);

const roomFactor = (state: GameState, id: FollowerId) => (roomOpen(state, id) ? config.rooms.roleFactor : 1);

export const roomHelps = (state: GameState, id: FollowerId) => works(state, id) && roomOpen(state, id);

export function currentRoles(state: GameState) {
  const { mousePerOtherKind, raccoonAway, dogNeighbours, humanPatsPerSecond } = config.roles;
  return {
    mousePerOtherKind: 1 + (mousePerOtherKind - 1) * roomFactor(state, "mouse"),
    raccoonAway: raccoonAway * roomFactor(state, "raccoon"),
    dogNeighbours: dogNeighbours * roomFactor(state, "dog"),
    humanPatsPerSecond: humanPatsPerSecond * roomFactor(state, "human"),
  };
}

export function roleMultiplier(state: GameState, id: FollowerId, away = false): number {
  const { mousePerOtherKind, raccoonAway, dogNeighbours } = currentRoles(state);
  const zooming = state.life.zoomiesSeconds > 0;
  const company = mousePerOtherKind ** followerIds.filter((other) => other !== "mouse" && works(state, other)).length;
  const guarded = works(state, "dog") ? dogNeighbours : 1;
  const chasing = zooming && paired(state, "chase") ? config.pairs.chaseMultiplier : 1;
  const multiplier: Record<FollowerId, number> = {
    mouse: company,
    pigeon: paired(state, "crumbs") ? company : 1,
    raccoon: away || (zooming && paired(state, "backDoor")) ? raccoonAway : 1,
    human: guarded,
    dog: chasing,
    rabbit: guarded * chasing,
  };
  return multiplier[id];
}

function favouriteMultiplier(state: GameState, id: FollowerId) {
  if (!wears(state, "favourite")) return 1;
  const { multiplier, others } = config.tricks.favourite;
  return state.forever.favourite === id ? multiplier : others;
}

export const baseIncome = (state: GameState, id: FollowerId, away = false) =>
  mul(levelIncome(id, state.life.followers[id]), big(roleMultiplier(state, id, away) * favouriteMultiplier(state, id)));

export const withLevel = ({ life, forever }: GameState, id: FollowerId, level: number): GameState => ({
  life: { ...life, followers: { ...life.followers, [id]: level } },
  forever,
});

export const followerIncome = (state: GameState, id: FollowerId, level: number, permanent = 1) =>
  mul(baseIncome(withLevel(state, id, level), id), totalMultiplier(state, permanent));

export const plainIncome = (state: GameState, away = false) =>
  followerIds.reduce((sum, id) => add(sum, baseIncome(state, id, away)), ZERO);

export const income = (state: GameState, permanent = 1, away = false) =>
  mul(plainIncome(state, away), totalMultiplier(state, permanent));

export const humanPats = (state: GameState) => (works(state, "human") ? currentRoles(state).humanPatsPerSecond : 0);

export const zoomiesLength = (state: GameState) =>
  config.zoomies.seconds + (works(state, "rabbit") ? config.roles.rabbitZoomiesSeconds : 0);

export const zoomiesMultiplier = (state: GameState, chosen = currentPath(state)) =>
  zoomiesGift(state, chosen) + (roomHelps(state, "rabbit") ? config.rooms.strongerZoomies : 0);

export const zoomiesBoost = (state: GameState) => (state.life.zoomiesSeconds > 0 ? zoomiesMultiplier(state) : 1);

export const secondsToSunbeam = ({ life }: GameState) =>
  Math.max(0, config.tricks.sunbeam.secondsWithoutPet - life.secondsWithoutPet);

export const basksInSunbeam = (state: GameState) => wears(state, "sunbeam") && secondsToSunbeam(state) === 0;

export function currentIncome(state: GameState, permanent = 1, away = false) {
  const sunbeam = !away && basksInSunbeam(state) ? config.tricks.sunbeam.multiplier : 1;
  return mul(income(state, permanent, away), big(zoomiesBoost(state) * sunbeam));
}

export function kneadingGain(state: GameState, permanent = 1) {
  const secondsKneaded = Math.min(1, state.life.secondsWithoutPet);
  const extra = config.tricks.kneading.multiplier - 1;
  return mul(income(state, permanent), big(extra * secondsKneaded * zoomiesBoost(state)));
}

export const nextMilestone = (state: GameState, id: FollowerId) => milestoneAfter(state.life.followers[id]);

export const nextMilestoneMultiplier = (state: GameState, id: FollowerId) =>
  config.milestones.multiplier **
  (milestonesReached(nextMilestone(state, id)) - milestonesReached(state.life.followers[id]));

const discount = (state: GameState) =>
  wears(state, "impulseBuyer") && state.life.zoomiesSeconds > 0 ? config.tricks.impulseBuyer.discount : 1;

export const followerPrice = (state: GameState, id: FollowerId) => ({
  firstDigits: Math.log10(config.followers[id].cost / discount(state)),
  growth: config.followerCostGrowth,
});

export function followerCost(state: GameState, id: FollowerId, amount: BuyAmount): { levels: number; cost: Big } {
  const owned = state.life.followers[id];
  const costOf = (levels: number) => ({ levels, cost: totalCost(followerPrice(state, id), owned, levels) });
  if (amount === "milestone") return costOf(nextMilestone(state, id) - owned);
  if (amount !== "max") return costOf(amount);
  const most = costOf(Math.max(1, affordableCount(followerPrice(state, id), owned, add(state.life.treats, big(1)))));
  return most.levels > 1 && !gte(state.life.treats, most.cost) ? costOf(most.levels - 1) : most;
}

export const demandPrice = (state: GameState) => ({
  firstDigits: Math.log10(
    config.demand.cost /
      demandDiscount(state) /
      (works(state, "pigeon") ? config.roles.pigeonDiscount : 1) /
      discount(state),
  ),
  growth: config.demand.costGrowth,
});

export const demandCost = (state: GameState) => totalCost(demandPrice(state), state.life.demands, 1);

export function goalOfStage({ life, forever }: GameState, stage: number): Big | null {
  const { firstLifeGoals } = config.evolution;
  if (forever.livesFinished === 0) {
    const goal = firstLifeGoals[stage];
    return goal === undefined ? null : big(goal);
  }
  const digits = forever.goalDigits[stage];
  return digits === undefined ? null : fromLog10(digits + life.strengthAtBirth * treatDigitsPerMultiplierDigit);
}

export const evolutionGoal = (state: GameState) => goalOfStage(state, config.forms[state.life.form].stage);

function goalDigitsForNextLife({ life, forever }: GameState, stage: number, digits: number) {
  const { shareOfLife, learning, digitsLostWhenMissed } = config.evolution;
  const reachedAt = life.evolvedAtSeconds[stage];
  if (forever.livesFinished === 0 || reachedAt === 0) return digits;
  if (reachedAt === undefined) return digits - digitsLostWhenMissed;
  const wantedAt = (shareOfLife[stage] ?? 1) * life.secondsWatched;
  return digits + learning * treatDigitsPerMultiplierDigit * Math.log10(wantedAt / reachedAt);
}

export function goalsForNextLife(state: GameState) {
  const goals: number[] = [];
  for (const [stage, digits] of state.forever.goalDigits.entries()) {
    const least = (goals[stage - 1] ?? 0) + config.evolution.smallestStepDigits;
    goals.push(Math.max(least, goalDigitsForNextLife(state, stage, digits)));
  }
  return goals;
}

export function canEvolve(state: GameState) {
  const goal = evolutionGoal(state);
  return goal !== null && gte(state.life.treatsThisLife, goal);
}

const powerOffsetDigits = Math.log10(config.nextLife.treatsPerPower) * config.nextLife.powerExponent;

export const powerForTreats = (treats: Big) =>
  floor(fromLog10(log10(treats) * config.nextLife.powerExponent - powerOffsetDigits));

export const treatsForPower = (power: Big) =>
  fromLog10((log10(power) + powerOffsetDigits) / config.nextLife.powerExponent);

export const secondsUntilNextLife = (state: GameState) =>
  state.forever.livesFinished === 0 ? 0 : Math.max(0, config.nextLife.minSeconds - state.life.secondsThisLife);

export const nextLifePower = ({ forever }: GameState) =>
  forever.purrPower.m === 0
    ? big(config.nextLife.firstPower)
    : ceil(mul(forever.purrPower, big(config.nextLife.minPowerGrowth)));

export function powerAfterLife(state: GameState): Big {
  const reached = powerForTreats(state.forever.treatsThisUniverse);
  const least = nextLifePower(state);
  return gte(reached, least) ? reached : least;
}

export const nextLifeTreats = (state: GameState) =>
  sub(treatsForPower(nextLifePower(state)), sub(state.forever.treatsThisUniverse, state.life.treatsThisLife));

export const canStartNextLife = (state: GameState) =>
  secondsUntilNextLife(state) === 0 && gte(powerForTreats(state.forever.treatsThisUniverse), nextLifePower(state));

export const nextStarTreats = ({ forever }: GameState) =>
  fromLog10(config.universe.firstStarDigits + forever.stars * config.universe.digitsPerStar);

export const powerAfterUniverse = (state: GameState) =>
  floor(fromLog10(Math.max(0, log10(state.forever.purrPower) - config.universe.powerDigitsLost)));

export function newUniverseGain(state: GameState) {
  const { firstStarDigits, digitsPerStar } = config.universe;
  const reached = Math.floor((log10(state.life.treatsThisLife) - firstStarDigits) / digitsPerStar) + 1;
  return Math.max(0, reached - state.forever.stars);
}

export const canStartNewUniverse = (state: GameState) =>
  state.forever.livesFinished > 0 && secondsUntilNextLife(state) === 0 && newUniverseGain(state) > 0;
