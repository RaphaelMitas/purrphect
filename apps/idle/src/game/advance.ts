import { buyDemands, buyLevels, earn } from "./actions";
import { type Big, big, mul, sub, ZERO } from "./big";
import { config, followerIds } from "./config";
import { affordableCount } from "./growth";
import type { GameState } from "./state";
import { currentPath, demandPrice, followerPrice, followerUnlocked, income, zoomiesMultiplier } from "./view";

const LIVE = [{ seconds: Infinity, share: 1 }];

function earnFor(state: GameState, seconds: number, share: number, permanent: number): GameState {
  const boost = state.zoomiesSeconds > 0 ? zoomiesMultiplier(state) : 1;
  return {
    ...earn(state, mul(income(state, permanent), big(seconds * share * boost))),
    zoomiesSeconds: Math.max(0, state.zoomiesSeconds - seconds),
  };
}

function autoBuy(state: GameState): GameState {
  const { shareOfTreats, bulkStars, levelsPerTurn, demandsPerTurn, everySeconds } = config.autoBuy;
  const bulk = state.stars >= bulkStars;
  const budget = (current: GameState) => mul(current.treats, big(shareOfTreats));
  const withFollowers = followerIds.reduce((current, id) => {
    if (!followerUnlocked(current, id)) return current;
    const levels = affordableCount(followerPrice(id), current.followers[id], budget(current));
    return buyLevels(current, id, bulk ? levels : Math.min(levels, levelsPerTurn));
  }, state);
  const demands = affordableCount(demandPrice(withFollowers), withFollowers.demands, budget(withFollowers));
  const bought = buyDemands(withFollowers, bulk ? demands : Math.min(demands, demandsPerTurn));
  return { ...bought, autoBuyInSeconds: everySeconds };
}

export function advance(state: GameState, seconds: number, permanent = 1, away = false): GameState {
  if (!(seconds > 0 && seconds < Infinity)) return state;
  const buys = !away && state.livesFinished >= config.autoBuy.lives;
  const awayShare = currentPath(state) === "cosy" ? config.paths.cosy.awayMultiplier : 1;
  let next = state;
  let unpaid = seconds;
  for (const phase of away ? config.away : LIVE) {
    let left = Math.min(unpaid, phase.seconds);
    unpaid -= left;
    while (left > 0) {
      const span = Math.min(left, next.zoomiesSeconds || Infinity, buys ? next.autoBuyInSeconds : Infinity);
      next = earnFor(next, span, away ? phase.share * awayShare : 1, permanent);
      left -= span;
      if (!buys) continue;
      const autoBuyInSeconds = next.autoBuyInSeconds - span;
      next = autoBuyInSeconds > 0 ? { ...next, autoBuyInSeconds } : autoBuy(next);
    }
  }
  return {
    ...next,
    secondsThisLife: state.secondsThisLife + seconds,
    petsAllowed: Math.min(config.petting.maxPerSecond, state.petsAllowed + seconds * config.petting.maxPerSecond),
    seenAt: state.seenAt + seconds * 1000,
  };
}

export function comeBack(
  state: GameState,
  now: number,
  permanent = 1,
): { state: GameState; away: number; earned: Big } {
  const away = (now - state.seenAt) / 1000;
  if (away > 0) {
    const next = advance(state, away, permanent, true);
    return { state: { ...next, seenAt: now }, away, earned: sub(next.treats, state.treats) };
  }
  const clockWasWrong = away < -config.wrongClockSeconds;
  return { state: clockWasWrong ? { ...state, seenAt: now } : state, away: 0, earned: ZERO };
}
