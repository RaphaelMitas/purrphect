import { observable } from "@purrphect/ui/lib/observable";
import { buyDemand, buyFollower, evolve, newUniverse, nextLife, pet } from "@/game/actions";
import { advance, comeBack } from "@/game/advance";
import { add, type Big, div, mul, ZERO } from "@/game/big";
import type { FindId, FollowerId, PathId, TrickId } from "@/game/config";
import { openParcel, putAway, putBesideHer, revealSeen } from "@/game/parcels";
import { type GameState, newGame } from "@/game/state";
import { chooseFavourite, learnTrick, wearTricks } from "@/game/tricks";
import { type BuyAmount, baseIncome, currentPlace, plainIncome, works } from "@/game/view";
import { createSaves, type Disk } from "./saves";

export interface Absence {
  seconds: number;
  earned: Big;
  byRaccoons: Big;
}

interface Session {
  state: GameState;
  absence: Absence | null;
  trouble: "newer" | "damaged" | "unreachable" | null;
}

const SECONDS_BETWEEN_SAVES = 10;
const SECONDS_TO_SAVE_AFTER_ACTION = 1;
const SECONDS_WORTH_REPORTING = 60;
const SEEDS = 2 ** 32;

function broughtByRaccoons(state: GameState, earned: Big) {
  if (!works(state, "raccoon")) return ZERO;
  return mul(earned, div(baseIncome(state, "raccoon", true), plainIncome(state, true)));
}

const NO_ABSENCE: Absence = { seconds: 0, earned: ZERO, byRaccoons: ZERO };

export function createSession({ disk, now, random }: { disk: Disk; now: () => number; random: () => number }) {
  const newSeed = Math.floor(random() * SEEDS);
  const saves = createSaves(disk, newSeed);
  const loaded = saves.load();
  const session = observable<Session>({
    state: loaded.status === "ok" ? loaded.state : newGame(now(), newSeed),
    absence: null,
    trouble: loaded.status === "ok" || loaded.status === "empty" ? null : loaded.status,
  });
  const locked = loaded.status === "newer" || loaded.status === "unreachable";
  let secondsToSave = SECONDS_BETWEEN_SAVES;

  const state = () => session.read().state;
  const placeBeforeAbsence = currentPlace(state());
  const update = (change: Partial<Session>) => session.write({ ...session.read(), ...change });

  const write = (next: GameState) => {
    if (locked) return false;
    secondsToSave = SECONDS_BETWEEN_SAVES;
    try {
      saves.save(next, now());
      return true;
    } catch (error) {
      console.error(error);
      return false;
    }
  };

  const save = () => write(state());

  const act = (next: GameState) => {
    if (locked || next === state()) return false;
    update({ state: next });
    secondsToSave = Math.min(secondsToSave, SECONDS_TO_SAVE_AFTER_ACTION);
    return true;
  };

  const returnFromAbsence = () => {
    if (locked) return;
    const { state: next, away, earned } = comeBack(state(), now());
    const uncollected = session.read().absence ?? NO_ABSENCE;
    const absence = {
      seconds: uncollected.seconds + away,
      earned: add(uncollected.earned, earned),
      byRaccoons: add(uncollected.byRaccoons, broughtByRaccoons(next, earned)),
    };
    const worthReporting = absence.seconds >= SECONDS_WORTH_REPORTING && absence.earned.m > 0;
    update({ state: next, absence: worthReporting ? absence : null });
  };

  returnFromAbsence();

  return {
    subscribe: session.subscribe,
    read: session.read,
    placeBeforeAbsence,
    locked,
    save,
    returnFromAbsence,
    welcomeBack: () => update({ absence: null }),
    acceptFreshStart: () => update({ trouble: null }),
    tick: (seconds: number) => {
      if (locked) return;
      update({ state: advance(state(), seconds) });
      secondsToSave -= seconds;
      if (secondsToSave <= 0) save();
    },
    pet: () => {
      const result = pet(state());
      return act(result.state) ? result : null;
    },
    buyFollower: (id: FollowerId, amount: BuyAmount) => act(buyFollower(state(), id, amount)),
    buyDemand: () => act(buyDemand(state())),
    evolve: (path?: PathId) => act(evolve(state(), path)),
    openParcel: () => {
      const result = openParcel(state());
      if (!result || !write(result.state)) return null;
      update({ state: result.state });
      return result.opened;
    },
    revealSeen: () => {
      if (act(revealSeen(state()))) save();
    },
    putBesideHer: (id: FindId, insteadOf?: FindId) => act(putBesideHer(state(), id, insteadOf)),
    putAway: (id: FindId) => act(putAway(state(), id)),
    learnTrick: (trick: TrickId) => act(learnTrick(state(), trick)),
    wearTricks: (tricks: TrickId[]) => act(wearTricks(state(), tricks)),
    chooseFavourite: (id: FollowerId) => act(chooseFavourite(state(), id)),
    nextLife: () => act(nextLife(state())),
    newUniverse: () => act(newUniverse(state())),
  };
}
