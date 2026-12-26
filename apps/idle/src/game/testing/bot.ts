import { buyDemand, buyFollower, evolve, newUniverse, nextLife, pet } from "../actions";
import { advance, comeBack } from "../advance";
import { add, type Big, big, div, gte, log10, mul, sub, toNumber } from "../big";
import { config, type FollowerId, followerIds, formIds, type PathId, pathIds, type TrickId } from "../config";
import { followerUnlocked } from "../hiring";
import { openParcel, revealSeen } from "../parcels";
import { type GameState, newGame } from "../state";
import { chooseFavourite, learnTrick, wearTricks } from "../tricks";
import {
  canEvolve,
  canStartNewUniverse,
  canStartNextLife,
  demandCost,
  followerCost,
  formRank,
  plainIncome,
  totalMultiplier,
  wears,
  withLevel,
} from "../view";

const DAY = 86_400;
const HOUR = 3600;
const HAND_SECONDS = 1.5;
const OPENING_SECONDS = 6;

type Session = { hour: number; minutes: number };
const sessions = (hours: number[], minutes: number): Session[] => hours.map((hour) => ({ hour, minutes }));

const usualDays = {
  casual: sessions([8, 13, 21], 5),
  fiveShort: sessions([8, 12, 16, 19, 22], 8),
  core: sessions([8, 12, 16, 19, 22], 8),
  engaged: sessions([7, 9, 11, 13, 15, 17, 19, 22], 15),
  oneEvening: sessions([8], 720),
};
export type Profile = keyof typeof usualDays;
export const profiles: Profile[] = ["casual", "fiveShort", "core", "engaged"];

const coreFirstDay = [...sessions([9], 30), ...sessions([12, 15, 18, 20, 22], 12)];
const sessionsOn = (profile: Profile, day: number) =>
  profile === "core" && day === 0 ? coreFirstDay : usualDays[profile];

type Purchase = {
  name: FollowerId | "demand";
  levels: number;
  cost: Big;
  waitSeconds: number;
  score: number;
  buy: (state: GameState) => GameState;
};

function purchases(state: GameState, petsPerSecond: number, permanent = 1): Purchase[] {
  const multiplier = totalMultiplier(state, permanent);
  const base = plainIncome(state);
  const perSecond = mul(add(base, big(petsPerSecond)), multiplier);
  const rated = (offer: Pick<Purchase, "name" | "levels" | "cost" | "buy">, extraIncome: Big): Purchase => {
    const missing = sub(offer.cost, state.life.treats);
    const waitSeconds = missing.m > 0 ? toNumber(div(missing, perSecond)) : 0;
    return { ...offer, waitSeconds, score: waitSeconds + toNumber(div(offer.cost, extraIncome)) };
  };
  const followers = followerIds
    .filter((id) => followerUnlocked(state, id))
    .flatMap((id) => {
      const owned = state.life.followers[id];
      const amounts = owned > 200 ? (["milestone"] as const) : ([1, "milestone"] as const);
      return amounts.map((amount) => {
        const { levels, cost } = followerCost(state, id, amount);
        const extra = sub(plainIncome(withLevel(state, id, owned + levels)), base);
        const buy = (current: GameState) => buyFollower(current, id, amount);
        return rated({ name: id, levels: owned + levels, cost, buy }, mul(extra, multiplier));
      });
    });
  if (state.life.followers.mouse === 0) return followers;
  const demand = rated(
    {
      name: "demand",
      levels: state.life.demands + 1,
      cost: demandCost(state),
      buy: (current) => buyDemand(current, permanent),
    },
    perSecond,
  );
  return [...followers, demand];
}

const bestOf = (offers: Purchase[]) => offers.reduce((a, b) => (b.score < a.score ? b : a));

export type Player = {
  petsPerSecond: number;
  path: PathId | "rotate";
  resetWhenPaybackSeconds: number;
  permanentFromDay: number;
  seed: number;
  tricks: TrickId[];
  favourite: FollowerId;
};

const usualPlayer: Player = {
  petsPerSecond: 1,
  path: "rotate",
  resetWhenPaybackSeconds: 900,
  permanentFromDay: Infinity,
  seed: 1,
  tricks: ["oldHabits", "impulseBuyer", "favourite", "longLunch", "kneading", "sunbeam"],
  favourite: "rabbit",
};

const lastForms = { cosy: "household", wild: "firemane", mystic: "eclipse" } as const;
const leastLived = (state: GameState) =>
  pathIds.reduce((a, b) => (state.forever.livesAsForm[lastForms[b]] < state.forever.livesAsForm[lastForms[a]] ? b : a));

type Life = { activeMinutes: number; minutes: number; day: number; evolvedAtMinutes: number[] };

export function play(profile: Profile, days: number, changes: Partial<Player> = {}) {
  const player = { ...usualPlayer, ...changes };
  let state = newGame(0, 1);
  let now = 0;
  let activeSeconds = 0;
  let lifeStartedAt = 0;
  let evolvedAtMinutes: number[] = [];
  let permanent = 1;
  let petsDue = 0;
  const lives: Life[] = [];
  const starDays: number[] = [];
  const visits: { day: number; purchases: number; evolutions: number }[] = [];
  const unlockDays: Partial<Record<FollowerId, number>> = {};
  const allFormsOnDay: number[] = [];

  const petsPerSecond = () => (wears(state, "sunbeam") ? 0 : player.petsPerSecond);

  const wait = (seconds: number) => {
    const petsAtOnce = wears(state, "kneading") ? 1 : config.petting.maxPerSecond;
    const pause = petsAtOnce / petsPerSecond();
    for (let left = seconds; left > 0; left -= pause) {
      const span = Math.min(left, pause);
      petsDue += span * petsPerSecond();
      for (; petsDue >= 1; petsDue--) state = pet(state, permanent).state;
      state = advance(state, span, permanent);
    }
    now += seconds;
    activeSeconds += seconds;
  };

  const grow = (visit: { evolutions: number }) => {
    while (canEvolve(state)) {
      state = evolve(state, player.path === "rotate" ? leastLived(state) : player.path);
      evolvedAtMinutes.push((activeSeconds - lifeStartedAt) / 60);
      visit.evolutions++;
      const lowestRank = Math.min(...formIds.map((form) => formRank(state, form)));
      while (allFormsOnDay.length < lowestRank) allFormsOnDay.push(now / DAY);
    }
  };

  const unpack = () => {
    for (let result = openParcel(state); result; result = openParcel(state)) {
      state = revealSeen(result.state);
      wait(OPENING_SECONDS);
    }
  };

  const practise = () => {
    state = player.tricks.reduce(learnTrick, state);
    const learned = player.tricks.filter((trick) => state.forever.learned.includes(trick));
    state = wearTricks(state, learned.slice(0, config.tricks.mostWorn));
    state = chooseFavourite(state, followerUnlocked(state, player.favourite) ? player.favourite : "human");
  };

  const startOver = () => {
    practise();
    const reborn = canStartNewUniverse(state) ? newUniverse(state) : nextLife(state);
    lives.push({
      activeMinutes: activeSeconds / 60,
      minutes: (activeSeconds - lifeStartedAt) / 60,
      day: now / DAY,
      evolvedAtMinutes,
    });
    if (reborn.forever.stars > state.forever.stars) starDays.push(now / DAY);
    state = reborn;
    evolvedAtMinutes = [];
    lifeStartedAt = activeSeconds;
    wait(5);
  };

  for (let day = 0; day < days; day++) {
    if (day >= player.permanentFromDay) permanent = 2;
    for (const { hour, minutes } of sessionsOn(profile, day)) {
      const arrival = day * DAY + hour * HOUR;
      if (activeSeconds === 0) state = newGame(arrival * 1000, player.seed);
      state = comeBack(state, arrival * 1000, permanent).state;
      now = arrival;
      const visit = { day, purchases: 0, evolutions: 0 };
      const end = activeSeconds + minutes * 60;
      while (activeSeconds < end - 0.01) {
        grow(visit);
        unpack();
        const offers = purchases(state, petsPerSecond(), permanent);
        const best = bestOf(offers);
        const mayStartOver = canStartNewUniverse(state) || canStartNextLife(state);
        if (best.score >= player.resetWhenPaybackSeconds && mayStartOver) {
          startOver();
          continue;
        }
        const left = end - activeSeconds;
        const affordable = offers.filter((offer) => offer.waitSeconds === 0);
        const choice = best.waitSeconds <= left ? best : affordable.length > 0 ? bestOf(affordable) : null;
        if (!choice || choice.waitSeconds > 1) {
          wait(Math.min(left, choice?.waitSeconds ?? left, 15));
          continue;
        }
        if (choice.waitSeconds > 0) wait(choice.waitSeconds);
        const bought = choice.buy(state);
        if (bought !== state) {
          visit.purchases++;
          if (choice.name !== "demand") unlockDays[choice.name] ??= now / DAY;
        }
        state = bought;
        wait(HAND_SECONDS);
      }
      visits.push(visit);
    }
    if (log10(state.forever.treatsEver) > 100 * (day + 30)) throw new Error(`${profile} runs away on day ${day + 1}`);
  }
  return { state, lives, starDays, visits, unlockDays, allFormsOnDay };
}

export function openingMinutes(minutes: number, petsPerSecond: number, path: PathId, buys = true) {
  const TICK = 0.1;
  const PATIENCE_SECONDS = 10;
  let state = newGame(0, 1);
  let handsFreeAt = 3;
  let pets = 0;
  const moments: { at: number; name: string }[] = [];
  for (let tick = 1; tick * TICK <= minutes * 60; tick++) {
    const at = tick * TICK;
    state = advance(state, TICK);
    if (at < handsFreeAt) continue;
    pets += petsPerSecond * TICK;
    if (pets >= 1) {
      pets--;
      state = pet(state).state;
    }
    if (canEvolve(state)) {
      state = evolve(state, path);
      moments.push({ at, name: state.life.form });
      handsFreeAt = at + 6;
      continue;
    }
    if (!buys) continue;
    const unpacked = openParcel(state);
    if (unpacked) {
      state = revealSeen(unpacked.state);
      moments.push({ at, name: `parcel ${unpacked.opened.number}` });
      handsFreeAt = at + OPENING_SECONDS;
      continue;
    }
    const offers = purchases(state, petsPerSecond);
    const goal = bestOf(offers);
    const small = offers.filter((offer) => gte(goal.cost, mul(offer.cost, big(5))) && offer.waitSeconds === 0);
    const choice = goal.waitSeconds > PATIENCE_SECONDS && small.length > 0 ? bestOf(small) : goal;
    if (choice.waitSeconds > 0) continue;
    state = choice.buy(state);
    moments.push({ at, name: `${choice.name} ${choice.levels}` });
    handsFreeAt = at + HAND_SECONDS;
  }
  return { moments, state };
}
