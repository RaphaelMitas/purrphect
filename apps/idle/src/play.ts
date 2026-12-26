import { showFindsSide } from "@/feel/findsSide";
import { announce, noticeShown } from "@/feel/notices";
import { parcelSounds } from "@/feel/parcelSounds";
import { questionOpen } from "@/feel/question";
import { revealShown, showReveal } from "@/feel/reveal";
import { sounds } from "@/feel/sounds";
import { touches } from "@/feel/touches";
import { config, type FollowerId, followerIds, formIds, type PathId, pairIds, type TrickId } from "@/game/config";
import { formatBig } from "@/game/format";
import { milestonesReached } from "@/game/growth";
import { allFinds, findProgress, parcelsSeen, unseenParcels, waitingParcels } from "@/game/parcels";
import type { GameState } from "@/game/state";
import { tricksOpen } from "@/game/systems";
import { hasRoomForTrick, knownTricks } from "@/game/tricks";
import {
  type BuyAmount,
  basksInSunbeam,
  canEvolve,
  canStartNewUniverse,
  canStartNextLife,
  currentIncome,
  currentPlace,
  isCosmic,
  paired,
  wears,
  works,
} from "@/game/view";
import { currentMessages } from "@/i18n/language";
import { standPicture } from "@/parcels/artwork";
import type { Reset } from "@/scene/reset";
import { scene } from "@/scene/scene";
import type { Surroundings } from "@/scene/world";
import { session } from "@/store/game";
import { forgetRoomsStillClosed, markRoomShown, nextStranger, roomToShow } from "@/store/introductions";
import { isNew, openRoom } from "@/store/news";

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

export function teach(trick: TrickId) {
  if (!session.learnTrick(trick)) return;
  const { state } = session.read();
  if (hasRoomForTrick(state)) session.wearTricks([...knownTricks(state.forever.worn), trick]);
  feel("milestone", "milestone");
  scene.celebrate(12);
}

const couriers = (state: GameState) => {
  const hired = followerIds.filter((id) => works(state, id));
  const walking = hired.filter((id) => id !== "human");
  return walking.length > 0 ? walking : hired;
};

function courierOf(state: GameState, parcel: number): FollowerId | null {
  const present = couriers(state);
  return present[parcel % present.length] ?? null;
}

export function openParcels(most: number) {
  if (scene.moment() || revealShown()) return;
  let left = most;
  while (left > 0 && session.openParcel()) left--;
  showWhatIsNew();
}

function showWhatIsNew() {
  const { state } = session.read();
  const [first, ...others] = unseenParcels(state);
  const room = roomToShow(state);
  if (first) {
    if ([first, ...others].some(({ finds }) => finds.some(({ isNew }) => isNew))) showFindsSide("finds");
    showReveal({ opened: [first, ...others], broughtBy: courierOf(state, first.number) ?? "mouse" });
  } else if (room) {
    showFindsSide("home");
    showReveal({ room });
  } else {
    showReveal(null);
  }
  scene.pause(revealShown());
}

export function finishReveal() {
  session.revealSeen();
  showWhatIsNew();
}

export function finishRoom(id: FollowerId) {
  markRoomShown(id);
  openRoom(id);
  showWhatIsNew();
}

export function stacked(parcels: number) {
  const before = scene.stack();
  scene.countStack(parcels);
  if (before !== null && parcels > before && playerIsLooking()) parcelSounds().land();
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

const besideHer = (state: GameState) =>
  state.forever.findsBesideHer.flatMap((id) =>
    allFinds
      .filter((find) => find.id === id)
      .map((find) => ({
        picture: standPicture(id, findProgress(state, find).rank),
        isLegendary: find.rarity === "legendary",
      })),
  );

function surroundings(state: GameState): Surroundings {
  return {
    place: currentPlace(state),
    crew: followerIds.filter((id) => works(state, id)),
    pairs: pairIds.filter((pair) => paired(state, pair)),
    delivery: `+${formatBig(currentIncome(state), currentMessages().locale)}`,
    zoomies: state.life.zoomiesSeconds > 0,
    ready: canEvolve(state),
    cosmic: formIds.filter((form) => isCosmic(state, form)),
    waiting: waitingParcels(state),
    courier: courierOf(state, parcelsSeen(state)),
    shelf: besideHer(state),
    sunny: basksInSunbeam(state),
    kneads: wears(state, "kneading"),
  };
}

const playerIsLooking = () =>
  scene.inFront() && !scene.moment() && !noticeShown() && !questionOpen() && !revealShown() && !scene.tidying();

function introduceNewcomer({ crew, pairs }: Surroundings) {
  if (scene.stack() && nextStranger(["parcel"])) {
    announce({ about: "parcel" });
    return;
  }
  const follower = nextStranger(crew);
  if (follower) {
    announce({ about: "follower", id: follower });
    scene.invite([follower]);
    return;
  }
  const pair = nextStranger(pairs);
  if (pair) {
    announce({ about: "pair", id: pair });
    sounds.welcome();
    scene.invite(config.pairs.animals[pair]);
    return;
  }
  if (tricksOpen(session.read().state) && !isNew("helpers") && nextStranger(["tricks"])) {
    announce({ about: "tricks" });
    sounds.welcome();
  }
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
    if (now.zoomies && !zoomies && !revealShown()) {
      sounds.zoomies();
      scene.celebrate(12);
    }
    zoomies = now.zoomies;
    if (now.waiting > 0) parcelSounds();
    if (absence || revealShown()) return;
    if (now.place !== place) {
      place = now.place;
      feel("evolve", "evolve");
      announce({ about: "place", id: place });
    }
    if (playerIsLooking()) introduceNewcomer(now);
  };
  if (!session.locked) forgetRoomsStillClosed(session.read().state);
  showWhatIsNew();
  follow();
  session.subscribe(follow);
}
