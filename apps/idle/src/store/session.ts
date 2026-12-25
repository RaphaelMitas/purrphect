import { buyDemand, buyFollower, evolve, newUniverse, nextLife, pet } from "@/game/actions";
import { advance, comeBack } from "@/game/advance";
import type { Big } from "@/game/big";
import type { FollowerId, PathId } from "@/game/config";
import { type GameState, newGame } from "@/game/state";
import type { BuyAmount } from "@/game/view";
import { observable } from "@/lib/observable";
import { createSaves, type Disk } from "./saves";

export interface Absence {
  seconds: number;
  earned: Big;
}

interface Session {
  state: GameState;
  absence: Absence | null;
  trouble: "newer" | "damaged" | null;
}

const SECONDS_BETWEEN_SAVES = 10;
const SECONDS_TO_SAVE_AFTER_ACTION = 1;
const SECONDS_WORTH_REPORTING = 60;

export function createSession({ disk, now }: { disk: Disk; now: () => number }) {
  const saves = createSaves(disk);
  const loaded = saves.load();
  const session = observable<Session>({
    state: loaded.status === "ok" ? loaded.state : newGame(now()),
    absence: null,
    trouble: loaded.status === "newer" || loaded.status === "damaged" ? loaded.status : null,
  });
  const locked = loaded.status === "newer";
  let secondsToSave = SECONDS_BETWEEN_SAVES;

  const state = () => session.read().state;
  const update = (change: Partial<Session>) => session.write({ ...session.read(), ...change });

  const save = () => {
    if (locked) return;
    secondsToSave = SECONDS_BETWEEN_SAVES;
    try {
      saves.save(state(), now());
    } catch (error) {
      console.error(error);
    }
  };

  const act = (next: GameState) => {
    if (locked || next === state()) return false;
    update({ state: next });
    secondsToSave = Math.min(secondsToSave, SECONDS_TO_SAVE_AFTER_ACTION);
    return true;
  };

  const returnFromAbsence = () => {
    if (locked) return;
    const { state: next, away, earned } = comeBack(state(), now());
    const worthReporting = away >= SECONDS_WORTH_REPORTING && earned.m > 0;
    update({ state: next, absence: worthReporting ? { seconds: away, earned } : session.read().absence });
  };

  returnFromAbsence();

  return {
    subscribe: session.subscribe,
    read: session.read,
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
    nextLife: () => act(nextLife(state())),
    newUniverse: () => act(newUniverse(state())),
  };
}
