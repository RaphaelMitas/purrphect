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
  currentIncome,
  currentPlace,
  isCosmic,
} from "@/game/view";
import { currentMessages } from "@/i18n/language";
import type { Reset } from "@/scene/reset";
import { scene } from "@/scene/scene";
import type { Surroundings } from "@/scene/world";
import { session } from "@/store/game";

const PURRS_PER_METER = 4;

function feel(sound: keyof typeof sounds, touch: keyof typeof touches) {
  sounds[sound]();
  touches[touch]();
}

const purrsHeard = (purr: number) => Math.floor((purr / config.zoomies.purrNeeded) * PURRS_PER_METER);

export function petMimi() {
  scene.skip();
  const before = session.read().state.life.purr;
  const result = session.pet();
  if (!result) return;
  scene.petted(`+${formatBig(result.gain, currentMessages().locale)}`);
  if (result.zoomies) {
    feel("zoomies", "milestone");
    scene.celebrate(12);
    return;
  }
  feel("pet", "pet");
  if (purrsHeard(result.state.life.purr) > purrsHeard(before)) sounds.purr();
}

export function hire(id: FollowerId, amount: BuyAmount) {
  if (scene.resetting()) return;
  const before = session.read().state.life.followers[id];
  if (!session.buyFollower(id, amount)) return;
  const level = session.read().state.life.followers[id];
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
  if (scene.resetting() || !session.buyDemand()) return;
  feel("milestone", "milestone");
  scene.celebrate(12);
}

export function evolveMimi(path?: PathId) {
  if (!scene.moment() && session.evolve(path)) scene.evolve(session.read().state.life.form);
}

export const mayStartOver = { nextLife: canStartNextLife, newUniverse: canStartNewUniverse };

let unfinished: Reset | null = null;

export function finishReset() {
  if (unfinished) session[unfinished]();
  unfinished = null;
}

export function startOver(kind: Reset) {
  if (scene.moment() || !mayStartOver[kind](session.read().state)) return;
  unfinished = kind;
  touches.milestone();
  scene.reset(kind);
}

export function clattered() {
  if (!scene.resetting()) return;
  sounds.nextLife();
  finishReset();
}

export function revealed() {
  const reset = scene.resetting();
  if (reset) {
    finishReset();
    touches.evolve();
    announce({ about: "reset", id: reset });
    return;
  }
  feel("evolve", "evolve");
  announce({ about: "form", id: session.read().state.life.form });
}

function surroundings(state: GameState): Surroundings {
  return {
    place: currentPlace(state),
    crew: followerIds.filter((id) => state.life.followers[id] > 0),
    delivery: `+${formatBig(currentIncome(state), currentMessages().locale)}`,
    zoomies: state.life.zoomiesSeconds > 0,
    ready: canEvolve(state),
    cosmic: formIds.filter((form) => isCosmic(state, form)),
  };
}

export function followTheGame() {
  let shown = "";
  let place = session.placeBeforeAbsence;
  const follow = () => {
    const { state, absence } = session.read();
    const now = surroundings(state);
    const key = JSON.stringify(now);
    if (key !== shown) scene.describe(now);
    shown = key;
    if (absence || now.place === place) return;
    place = now.place;
    feel("evolve", "evolve");
    announce({ about: "place", id: place });
  };
  follow();
  session.subscribe(follow);
}
