import { add, type Big, big, gte, mul, sub, ZERO } from "./big";
import { config, type FollowerId, type PathId } from "./config";
import { totalCost } from "./growth";
import { followerUnlocked } from "./hiring";
import { type Forever, type GameState, newLife } from "./state";
import {
  type BuyAmount,
  canEvolve,
  canStartNewUniverse,
  canStartNextLife,
  currentPath,
  demandPrice,
  followerCost,
  followerPrice,
  goalsForNextLife,
  income,
  kneadingGain,
  newUniverseGain,
  nextForms,
  pathGift,
  plainIncome,
  powerAfterLife,
  powerAfterUniverse,
  roomHelps,
  strengthDigits,
  totalMultiplier,
  treatsForPower,
  wears,
  zoomiesBoost,
  zoomiesLength,
} from "./view";

export const earn = ({ life, forever }: GameState, treats: Big): GameState => ({
  life: { ...life, treats: add(life.treats, treats), treatsThisLife: add(life.treatsThisLife, treats) },
  forever: {
    ...forever,
    treatsThisUniverse: add(forever.treatsThisUniverse, treats),
    treatsEver: add(forever.treatsEver, treats),
  },
});

type Patted = { state: GameState; gain: Big; zoomies: boolean };

export function pat(state: GameState, permanent = 1): Patted {
  const strength = pathGift(state, "wild", 1, config.paths.wild.petStrength);
  const running = state.life.zoomiesSeconds > 0;
  const plain = add(big(config.petting.treats), mul(plainIncome(state), big(config.petting.secondsOfIncome)));
  const boost = big(strength * zoomiesBoost(state));
  const gain = mul(mul(plain, boost), totalMultiplier(state, permanent));
  const purr = running ? state.life.purr : state.life.purr + strength;
  const zoomies = purr >= config.zoomies.purrNeeded;
  const { life, forever } = earn(state, gain);
  const excited = zoomies ? { purr: 0, zoomiesSeconds: zoomiesLength(state) } : { purr };
  return { state: { life: { ...life, ...excited }, forever }, gain, zoomies };
}

export function pet(state: GameState, permanent = 1): Patted {
  const { life, forever } = state;
  if (forever.petsAllowed < 1) return { state, gain: ZERO, zoomies: false };
  const patted = pat(
    { life: { ...life, secondsWithoutPet: 0 }, forever: { ...forever, petsAllowed: forever.petsAllowed - 1 } },
    permanent,
  );
  if (!wears(state, "kneading")) return patted;
  const kneaded = kneadingGain(state, permanent);
  return { ...patted, state: earn(patted.state, kneaded), gain: add(patted.gain, kneaded) };
}

export function buyLevels(state: GameState, id: FollowerId, levels: number): GameState {
  const { life, forever } = state;
  const cost = totalCost(followerPrice(state, id), life.followers[id], levels);
  if (levels < 1 || !followerUnlocked(state, id) || !gte(life.treats, cost)) return state;
  const followers = { ...life.followers, [id]: life.followers[id] + levels };
  return { life: { ...life, treats: sub(life.treats, cost), followers }, forever };
}

export const buyFollower = (state: GameState, id: FollowerId, amount: BuyAmount) =>
  buyLevels(state, id, followerCost(state, id, amount).levels);

export function buyDemands(state: GameState, count: number, permanent = 1): GameState {
  const { life, forever } = state;
  const cost = totalCost(demandPrice(state), life.demands, count);
  if (count < 1 || !gte(life.treats, cost)) return state;
  const fulfilled = { life: { ...life, treats: sub(life.treats, cost), demands: life.demands + count }, forever };
  if (!roomHelps(state, "pigeon")) return fulfilled;
  return earn(fulfilled, mul(income(state, permanent), big(count * config.rooms.secondsPaidPerDemand)));
}

export const buyDemand = (state: GameState, permanent = 1) => buyDemands(state, 1, permanent);

export function evolve(state: GameState, chosenPath?: PathId): GameState {
  const { life, forever } = state;
  const path = currentPath(state) ?? chosenPath;
  const form = nextForms(life.form).find((id) => config.forms[id].path === path);
  if (!form || !canEvolve(state)) return state;
  return {
    life: { ...life, form, evolvedAtSeconds: [...life.evolvedAtSeconds, life.secondsWatched] },
    forever: { ...forever, livesAsForm: { ...forever.livesAsForm, [form]: forever.livesAsForm[form] + 1 } },
  };
}

function bornAgain(old: GameState, gained: Partial<Forever>): GameState {
  const { livesAsForm, livesFinished, worn } = old.forever;
  const forever = {
    ...old.forever,
    ...gained,
    livesAsForm: { ...livesAsForm, kitten: livesAsForm.kitten + 1 },
    livesFinished: livesFinished + 1,
    goalDigits: goalsForNextLife(old),
  };
  const life = { ...newLife(1), tricks: worn, oldPath: currentPath(old) };
  return { life: { ...life, strengthAtBirth: strengthDigits({ life, forever }) }, forever };
}

export function nextLife(state: GameState): GameState {
  if (!canStartNextLife(state)) return state;
  return bornAgain(state, { purrPower: powerAfterLife(state) });
}

export function newUniverse(state: GameState): GameState {
  if (!canStartNewUniverse(state)) return state;
  const purrPower = powerAfterUniverse(state);
  return bornAgain(state, {
    purrPower,
    treatsThisUniverse: treatsForPower(purrPower),
    stars: state.forever.stars + newUniverseGain(state),
  });
}
