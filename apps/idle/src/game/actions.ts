import { add, type Big, big, floor, fromLog10, gte, log10, mul, sub, ZERO } from "./big";
import { config, type FollowerId, formIds, type PathId } from "./config";
import { totalCost } from "./growth";
import { type GameState, newGame } from "./state";
import {
  type BuyAmount,
  canEvolve,
  canStartNewUniverse,
  canStartNextLife,
  currentPath,
  demandPrice,
  followerCost,
  followerPrice,
  followerUnlocked,
  newUniverseGain,
  plainIncome,
  powerForTreats,
  totalMultiplier,
  treatsForPower,
  zoomiesMultiplier,
} from "./view";

export const earn = (state: GameState, treats: Big): GameState => ({
  ...state,
  treats: add(state.treats, treats),
  treatsThisLife: add(state.treatsThisLife, treats),
  treatsThisUniverse: add(state.treatsThisUniverse, treats),
  treatsEver: add(state.treatsEver, treats),
});

export function pet(state: GameState, permanent = 1): { state: GameState; gain: Big; zoomies: boolean } {
  if (state.petsAllowed < 1) return { state, gain: ZERO, zoomies: false };
  const strength = currentPath(state) === "wild" ? config.paths.wild.petStrength : 1;
  const running = state.zoomiesSeconds > 0;
  const plain = add(big(config.petting.treats), mul(plainIncome(state), big(config.petting.secondsOfIncome)));
  const boost = big(strength * (running ? zoomiesMultiplier(state) : 1));
  const gain = mul(mul(plain, boost), totalMultiplier(state, permanent));
  const purr = running ? state.purr : state.purr + strength;
  const zoomies = purr >= config.zoomies.purrNeeded;
  return {
    state: {
      ...earn(state, gain),
      petsAllowed: state.petsAllowed - 1,
      purr: zoomies ? 0 : purr,
      zoomiesSeconds: zoomies ? config.zoomies.seconds : state.zoomiesSeconds,
    },
    gain,
    zoomies,
  };
}

export function buyLevels(state: GameState, id: FollowerId, levels: number): GameState {
  const cost = totalCost(followerPrice(id), state.followers[id], levels);
  if (levels < 1 || !followerUnlocked(state, id) || !gte(state.treats, cost)) return state;
  return {
    ...state,
    treats: sub(state.treats, cost),
    followers: { ...state.followers, [id]: state.followers[id] + levels },
  };
}

export const buyFollower = (state: GameState, id: FollowerId, amount: BuyAmount) =>
  buyLevels(state, id, followerCost(state, id, amount).levels);

export function buyDemands(state: GameState, count: number): GameState {
  const cost = totalCost(demandPrice(state), state.demands, count);
  if (count < 1 || !gte(state.treats, cost)) return state;
  return { ...state, treats: sub(state.treats, cost), demands: state.demands + count };
}

export const buyDemand = (state: GameState) => buyDemands(state, 1);

export function evolve(state: GameState, chosenPath?: PathId): GameState {
  const path = currentPath(state) ?? chosenPath;
  const stage = config.forms[state.form].stage + 1;
  const form = formIds.find((id) => config.forms[id].path === path && config.forms[id].stage === stage);
  if (!form || !canEvolve(state)) return state;
  return { ...state, form, livesAsForm: { ...state.livesAsForm, [form]: state.livesAsForm[form] + 1 } };
}

function bornAgain(state: GameState): GameState {
  const fresh = newGame(state.seenAt);
  return {
    ...fresh,
    followers: { ...fresh.followers, mouse: 1 },
    treatsThisUniverse: state.treatsThisUniverse,
    treatsEver: state.treatsEver,
    livesAsForm: { ...state.livesAsForm, kitten: state.livesAsForm.kitten + 1 },
    livesFinished: state.livesFinished + 1,
    purrPower: state.purrPower,
    stars: state.stars,
  };
}

export function nextLife(state: GameState): GameState {
  if (!canStartNextLife(state)) return state;
  return bornAgain({ ...state, purrPower: powerForTreats(state.treatsThisUniverse) });
}

export function newUniverse(state: GameState): GameState {
  if (!canStartNewUniverse(state)) return state;
  const keptDigits = Math.max(0, log10(state.purrPower) - config.universe.powerDigitsLost);
  const purrPower = floor(fromLog10(keptDigits));
  return bornAgain({
    ...state,
    purrPower,
    treatsThisUniverse: treatsForPower(purrPower),
    stars: state.stars + newUniverseGain(state),
  });
}
