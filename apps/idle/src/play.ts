import { useSyncExternalStore } from "react";
import { announce } from "@/feel/notices";
import { sounds } from "@/feel/sounds";
import { touches } from "@/feel/touches";
import { config, type FollowerId, followerIds, formIds, type PathId } from "@/game/config";
import { formatBig } from "@/game/format";
import { milestonesReached } from "@/game/growth";
import type { GameState } from "@/game/state";
import {
  type BuyAmount,
  canEvolve,
  canStartNewUniverse,
  canStartNextLife,
  currentPlace,
  income,
  isCosmic,
} from "@/game/view";
import { currentMessages } from "@/i18n/language";
import { observable } from "@/lib/observable";
import type { Reset } from "@/scene/reset";
import { type Surroundings, scene } from "@/scene/scene";
import { session } from "@/store/game";

const PURRS_PER_METER = 4;

const resetting = observable<Reset | null>(null);

export const useResetting = () => useSyncExternalStore(resetting.subscribe, resetting.read);

function feel(sound: keyof typeof sounds, touch: keyof typeof touches) {
  sounds[sound]();
  touches[touch]();
}

const purrsHeard = (purr: number) => Math.floor((purr / config.zoomies.purrNeeded) * PURRS_PER_METER);

export function petMimi() {
  scene.skip();
  const before = session.read().state.purr;
  const result = session.pet();
  if (!result) return;
  scene.petted(`+${formatBig(result.gain, currentMessages().locale)}`);
  if (result.zoomies) {
    feel("zoomies", "milestone");
    scene.celebrate(12);
    return;
  }
  feel("pet", "pet");
  if (purrsHeard(result.state.purr) > purrsHeard(before)) sounds.purr();
}

export function hire(id: FollowerId, amount: BuyAmount) {
  if (resetting.read()) return;
  const before = session.read().state.followers[id];
  if (!session.buyFollower(id, amount)) return;
  const level = session.read().state.followers[id];
  if (before === 0) announce({ about: "follower", id });
  const milestone = milestonesReached(level) > milestonesReached(before);
  if (milestone) feel("milestone", "milestone");
  else feel("buy", "buy");
  scene.celebrate(milestone ? 12 : 6);
}

export function collect() {
  sounds.welcome();
  session.welcomeBack();
}

export function fulfilDemand() {
  if (resetting.read() || !session.buyDemand()) return;
  feel("milestone", "milestone");
  scene.celebrate(12);
}

export function evolveMimi(path?: PathId) {
  if (resetting.read()) return;
  if (session.evolve(path)) scene.evolve(session.read().state.form);
}

const mayStartOver = { nextLife: canStartNextLife, newUniverse: canStartNewUniverse };

export function startOver(kind: Reset) {
  if (resetting.read() || !mayStartOver[kind](session.read().state)) return;
  resetting.write(kind);
  touches.milestone();
  scene.reset(kind);
}

export function clattered() {
  const kind = resetting.read();
  if (!kind) return;
  sounds.nextLife();
  session[kind]();
}

export function revealed() {
  const reset = resetting.read();
  if (reset) {
    session[reset]();
    resetting.write(null);
    touches.evolve();
    announce({ about: "reset", id: reset });
    return;
  }
  feel("evolve", "evolve");
  announce({ about: "form", id: session.read().state.form });
}

function surroundings(state: GameState): Surroundings {
  return {
    place: currentPlace(state),
    crew: followerIds.filter((id) => state.followers[id] > 0),
    delivery: `+${formatBig(income(state), currentMessages().locale)}`,
    zoomies: state.zoomiesSeconds > 0,
    ready: canEvolve(state),
    cosmic: formIds.filter((form) => isCosmic(state, form)),
  };
}

export function followTheGame() {
  let shown = "";
  let { place } = surroundings(session.read().state);
  const follow = () => {
    const now = surroundings(session.read().state);
    const key = JSON.stringify(now);
    if (key === shown) return;
    shown = key;
    scene.describe(now);
    if (now.place === place) return;
    place = now.place;
    feel("evolve", "evolve");
    announce({ about: "place", id: place });
  };
  follow();
  session.subscribe(follow);
}
