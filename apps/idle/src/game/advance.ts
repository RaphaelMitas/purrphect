import { buyDemands, buyLevels, earn, pat } from "./actions";
import { type Big, big, mul, sub, ZERO } from "./big";
import { config, followerIds } from "./config";
import { affordableCount } from "./growth";
import { followerUnlocked } from "./hiring";
import { parcelsAfter } from "./parcels";
import type { GameState } from "./state";
import { buysAlone } from "./systems";
import { currentIncome, demandPrice, followerPrice, humanPats, pathGift, secondsToSunbeam, wears } from "./view";

const LIVE = [{ seconds: Infinity, share: 1 }];
const ROUNDING_SECONDS = 1e-6;

const secondsLeft = (before: number, passed: number) => (before - passed > ROUNDING_SECONDS ? before - passed : 0);

function earnFor(state: GameState, seconds: number, share: number, permanent: number, away: boolean): GameState {
  const { life, forever } = earn(state, mul(currentIncome(state, permanent, away), big(seconds * share)));
  const zoomiesSeconds = secondsLeft(life.zoomiesSeconds, seconds);
  return { life: { ...life, zoomiesSeconds, secondsWithoutPet: life.secondsWithoutPet + seconds }, forever };
}

function autoBuy(state: GameState, permanent: number): GameState {
  const { shareOfTreats, bulkStars, levelsPerTurn, demandsPerTurn } = config.autoBuy;
  const bulk = state.forever.stars >= bulkStars;
  const budget = ({ life }: GameState) => mul(life.treats, big(shareOfTreats));
  const withFollowers = followerIds.reduce((current, id) => {
    if (!followerUnlocked(current, id)) return current;
    const levels = affordableCount(followerPrice(current, id), current.life.followers[id], budget(current));
    return buyLevels(current, id, bulk ? levels : Math.min(levels, levelsPerTurn));
  }, state);
  const demands = affordableCount(demandPrice(withFollowers), withFollowers.life.demands, budget(withFollowers));
  return buyDemands(withFollowers, bulk ? demands : Math.min(demands, demandsPerTurn), permanent);
}

function everySecond(state: GameState, permanent: number): GameState {
  let next = buysAlone(state) ? autoBuy(state, permanent) : state;
  for (let pats = humanPats(next); pats > 0; pats--) next = pat(next, permanent).state;
  return { ...next, life: { ...next.life, autoBuyInSeconds: config.autoBuy.everySeconds } };
}

function awayPhases(state: GameState) {
  const [full, ...later] = config.away;
  const lunch = config.tricks.longLunch;
  return wears(state, "longLunch")
    ? [lunch, { ...full, seconds: full.seconds - lunch.seconds }, ...later]
    : config.away;
}

export function advance(state: GameState, seconds: number, permanent = 1, away = false): GameState {
  if (!(seconds > 0 && seconds < Infinity)) return state;
  const busy = !away && (buysAlone(state) || humanPats(state) > 0);
  const awayShare = pathGift(state, "cosy", 1, config.paths.cosy.awayMultiplier);
  let next = state;
  let unpaid = seconds;
  for (const phase of away ? awayPhases(state) : LIVE) {
    let left = Math.min(unpaid, phase.seconds);
    unpaid -= left;
    while (left > 0) {
      const { zoomiesSeconds, autoBuyInSeconds } = next.life;
      const untilSunbeam = !away && wears(next, "sunbeam") ? secondsToSunbeam(next) : 0;
      const span = Math.min(
        left,
        zoomiesSeconds || Infinity,
        untilSunbeam || Infinity,
        busy ? autoBuyInSeconds : Infinity,
      );
      next = earnFor(next, span, away ? phase.share * awayShare : 1, permanent, away);
      left -= span;
      if (!busy) continue;
      const untilNextSecond = secondsLeft(autoBuyInSeconds, span);
      next =
        untilNextSecond > 0
          ? { ...next, life: { ...next.life, autoBuyInSeconds: untilNextSecond } }
          : everySecond(next, permanent);
    }
  }
  const { life, forever } = next;
  return {
    life: {
      ...life,
      secondsThisLife: life.secondsThisLife + seconds,
      secondsWatched: life.secondsWatched + (away ? 0 : seconds),
    },
    forever: {
      ...forever,
      ...parcelsAfter(forever, seconds),
      petsAllowed: Math.min(config.petting.maxPerSecond, forever.petsAllowed + seconds * config.petting.maxPerSecond),
      seenAt: forever.seenAt + seconds * 1000,
    },
  };
}

export function comeBack(
  state: GameState,
  now: number,
  permanent = 1,
): { state: GameState; away: number; earned: Big } {
  const { life, forever } = state;
  const away = (now - forever.seenAt) / 1000;
  if (away > 0) {
    const next = advance(state, away, permanent, true);
    return {
      state: { life: next.life, forever: { ...next.forever, seenAt: now } },
      away,
      earned: sub(next.life.treats, life.treats),
    };
  }
  const clockWasWrong = away < -config.wrongClockSeconds;
  return { state: clockWasWrong ? { life, forever: { ...forever, seenAt: now } } : state, away: 0, earned: ZERO };
}
