import { router } from "expo-router";
import { announce, noticeShown } from "@/feel/notices";
import { questionOpen } from "@/feel/question";
import { sounds } from "@/feel/sounds";
import { touches } from "@/feel/touches";
import { config, type FollowerId, followerIds, formIds, type PathId, pairIds } from "@/game/config";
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
  paired,
  works,
} from "@/game/view";
import { currentMessages } from "@/i18n/language";
import type { Reset } from "@/scene/reset";
import { scene } from "@/scene/scene";
import type { Surroundings } from "@/scene/world";
import { session } from "@/store/game";
import { nextStranger } from "@/store/introductions";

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
    touches.milestone();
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
    crew: followerIds.filter((id) => works(state, id)),
    pairs: pairIds.filter((pair) => paired(state, pair)),
    delivery: `+${formatBig(currentIncome(state), currentMessages().locale)}`,
    zoomies: state.life.zoomiesSeconds > 0,
    ready: canEvolve(state),
    cosmic: formIds.filter((form) => isCosmic(state, form)),
  };
}

const playerIsLooking = () => !scene.moment() && !noticeShown() && !questionOpen() && !router.canGoBack();

function introduceNewcomer({ crew, pairs }: Surroundings) {
  const follower = nextStranger(crew);
  if (follower) {
    announce({ about: "follower", id: follower });
    scene.invite([follower]);
    return;
  }
  const pair = nextStranger(pairs);
  if (!pair) return;
  announce({ about: "pair", id: pair });
  sounds.welcome();
  scene.invite(config.pairs.animals[pair]);
}

export function followTheGame() {
  let shown = "";
  let place = session.placeBeforeAbsence;
  let zoomies = session.read().state.life.zoomiesSeconds > 0;
  const follow = () => {
    const { state, absence } = session.read();
    const now = surroundings(state);
    const key = JSON.stringify(now);
    if (key !== shown) scene.describe(now);
    shown = key;
    if (now.zoomies && !zoomies) {
      sounds.zoomies();
      scene.celebrate(12);
    }
    zoomies = now.zoomies;
    if (absence) return;
    if (now.place !== place) {
      place = now.place;
      feel("evolve", "evolve");
      announce({ about: "place", id: place });
    }
    if (playerIsLooking()) introduceNewcomer(now);
  };
  follow();
  session.subscribe(follow);
}
