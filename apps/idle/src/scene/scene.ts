import { observable } from "@purrphect/ui/lib/observable";
import { useSyncExternalStore } from "react";
import { AccessibilityInfo } from "react-native";
import { makeMutable } from "react-native-reanimated";
import { scheduleOnUI } from "react-native-worklets";
import type { FollowerId, FormId } from "@/game/config";
import { currentPlace } from "@/game/view";
import { session } from "@/store/game";
import { type Reset, skipReset, startReset } from "./reset";
import {
  describe,
  invite,
  newWorld,
  petted,
  type Surroundings,
  setStill,
  skipToBurst,
  sparkle,
  startEvolution,
  type World,
} from "./world";

const { state } = session.read();

export const world = makeMutable<World>(newWorld(currentPlace(state), state.life.form, 1 + (Date.now() % 100_000)));

function change<Args extends unknown[]>(edit: (current: World, ...args: Args) => void, ...args: Args) {
  scheduleOnUI(() => {
    "worklet";
    world.modify((current) => {
      "worklet";
      edit(current, ...args);
      return current;
    });
  });
}

export const paused = makeMutable(false);

const inFront = observable(false);

export const showStage = inFront.write;

const moment = observable<"evolution" | Reset | null>(null);

export const useMoment = () => useSyncExternalStore(moment.subscribe, moment.read);

const resetting = () => {
  const current = moment.read();
  return current === "evolution" ? null : current;
};

export const useResetting = () => useSyncExternalStore(moment.subscribe, resetting);

const tidying = observable(false);

export const useTidying = () => useSyncExternalStore(tidying.subscribe, tidying.read);

export const endTidying = () => tidying.write(false);

export const endMoment = () => moment.write(null);

export const scene = {
  petted: (text: string) => change(petted, text),
  invite: (guests: FollowerId[]) => change(invite, guests),
  celebrate: (count: number) => change(sparkle, count),
  inFront: inFront.read,
  moment: moment.read,
  resetting,
  tidying: tidying.read,
  evolve: (to: FormId) => {
    moment.write("evolution");
    change(startEvolution, to);
  },
  reset: (kind: Reset) => {
    moment.write(kind);
    tidying.write(world.get().shelf.length > 0);
    change(startReset, kind);
  },
  skip: () => {
    change(skipToBurst);
    change(skipReset);
  },
  pause: (sleeps: boolean) => paused.set(sleeps),
  describe: (surroundings: Surroundings) => change(describe, surroundings),
};

export function followReduceMotion() {
  const holdStill = (still: boolean) => change(setStill, still);
  AccessibilityInfo.isReduceMotionEnabled().then(holdStill).catch(console.error);
  AccessibilityInfo.addEventListener("reduceMotionChanged", holdStill);
}
