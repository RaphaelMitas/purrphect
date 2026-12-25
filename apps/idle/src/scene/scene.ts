import { AccessibilityInfo } from "react-native";
import { makeMutable } from "react-native-reanimated";
import { scheduleOnUI } from "react-native-worklets";
import type { FollowerId, FormId, PlaceId } from "@/game/config";
import { currentPlace } from "@/game/view";
import { session } from "@/store/game";
import { type Reset, skipReset, startReset } from "./reset";
import { newWorld, petted, skipToBurst, sparkle, startEvolution, type World } from "./world";

const { state } = session.read();

export const world = makeMutable<World>(newWorld(currentPlace(state), state.form, 1 + (Date.now() % 100_000)));

export interface Surroundings {
  place: PlaceId;
  crew: FollowerId[];
  delivery: string;
  zoomies: boolean;
  ready: boolean;
  cosmic: FormId[];
}

function change(edit: (current: World) => void) {
  scheduleOnUI(() => {
    "worklet";
    world.modify((current) => {
      "worklet";
      edit(current);
      return current;
    });
  });
}

export const scene = {
  petted: (text: string) =>
    change((current) => {
      "worklet";
      petted(current, text);
    }),
  celebrate: (count: number) =>
    change((current) => {
      "worklet";
      sparkle(current, count);
    }),
  evolve: (to: FormId) =>
    change((current) => {
      "worklet";
      startEvolution(current, to);
    }),
  reset: (kind: Reset) =>
    change((current) => {
      "worklet";
      startReset(current, kind);
    }),
  skip: () =>
    change((current) => {
      "worklet";
      skipToBurst(current);
      skipReset(current);
    }),
  describe: ({ place, crew, delivery, zoomies, ready, cosmic }: Surroundings) =>
    change((current) => {
      "worklet";
      if (current.place !== place) current.walkers = [];
      current.place = place;
      current.crew = crew;
      current.delivery = delivery;
      current.zoomies = zoomies;
      current.ready = ready;
      current.cosmic = cosmic;
    }),
};

const holdStill = (still: boolean) =>
  change((current) => {
    "worklet";
    current.still = still;
    current.walkers = [];
  });

export function followReduceMotion() {
  AccessibilityInfo.isReduceMotionEnabled().then(holdStill).catch(console.error);
  AccessibilityInfo.addEventListener("reduceMotionChanged", holdStill);
}
