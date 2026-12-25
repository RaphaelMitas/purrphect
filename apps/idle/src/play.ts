import { announce } from "@/feel/notices";
import { sounds } from "@/feel/sounds";
import { touches } from "@/feel/touches";
import { config, type FollowerId, followerIds, type PathId } from "@/game/config";
import { formatBig } from "@/game/format";
import { milestonesReached } from "@/game/growth";
import type { GameState } from "@/game/state";
import { type BuyAmount, canEvolve, currentIncome, currentPlace } from "@/game/view";
import { currentMessages } from "@/i18n/language";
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
  if (!session.buyDemand()) return;
  feel("milestone", "milestone");
  scene.celebrate(12);
}

export function evolveMimi(path?: PathId) {
  if (!scene.isEvolving() && session.evolve(path)) scene.evolve(session.read().state.form);
}

export function revealed() {
  feel("evolve", "evolve");
  announce({ about: "form", id: session.read().state.form });
}

function surroundings(state: GameState): Surroundings {
  return {
    place: currentPlace(state),
    crew: followerIds.filter((id) => state.followers[id] > 0),
    delivery: `+${formatBig(currentIncome(state), currentMessages().locale)}`,
    zoomies: state.zoomiesSeconds > 0,
    ready: canEvolve(state),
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
