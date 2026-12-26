import { div, toNumber } from "./big";
import { config, type FollowerId, type TrickId, trickIds } from "./config";
import type { Forever, GameState } from "./state";
import { tricksOpen } from "./systems";
import { albumRanks, currentPath, income, secondsToSunbeam } from "./view";

const { mostWorn, ranksForNext } = config.tricks;

const withForever = ({ life, forever }: GameState, changes: Partial<Forever>): GameState => ({
  life,
  forever: { ...forever, ...changes },
});

export const knownTricks = (tricks: string[]) => trickIds.filter((id) => tricks.includes(id));

export const learnedCount = ({ forever }: GameState) => knownTricks(forever.learned).length;

export const ranksToSpend = (state: GameState) =>
  ranksForNext.slice(0, learnedCount(state)).reduce((left, spent) => left - spent, albumRanks(state));

export const nextTrickPrice = (state: GameState) => ranksForNext[learnedCount(state)] ?? null;

export function canLearn(state: GameState) {
  const price = nextTrickPrice(state);
  return tricksOpen(state) && price !== null && ranksToSpend(state) >= price;
}

export function learnTrick(state: GameState, trick: TrickId): GameState {
  const { learned } = state.forever;
  if (!canLearn(state) || learned.includes(trick)) return state;
  return withForever(state, { learned: [...learned, trick] });
}

export const hasRoomForTrick = ({ forever }: GameState) => knownTricks(forever.worn).length < mostWorn;

export function wearTricks(state: GameState, tricks: TrickId[]): GameState {
  const allowed = tricks.length <= mostWorn && tricks.every((trick) => state.forever.learned.includes(trick));
  return allowed ? withForever(state, { worn: knownTricks(tricks) }) : state;
}

export const chooseFavourite = (state: GameState, favourite: FollowerId) => withForever(state, { favourite });

export function favouriteEffect(state: GameState, favourite: FollowerId, away = false) {
  const incomeWith = (tricks: string[]) =>
    income({ life: { ...state.life, tricks, zoomiesSeconds: 0 }, forever: { ...state.forever, favourite } }, 1, away);
  return toNumber(div(incomeWith(["favourite"]), incomeWith([])));
}

const CLASH: TrickId[] = ["sunbeam", "kneading"];

export const clashingTricks = (tricks: string[]) => (CLASH.every((trick) => tricks.includes(trick)) ? CLASH : null);

export function refundOverspent(state: GameState): GameState {
  if (ranksToSpend(state) >= 0) return state;
  const learned = state.forever.learned.filter((trick) => !knownTricks([trick]).length);
  return withForever(state, { learned, worn: [] });
}

export function trickNumbers(state: GameState) {
  const { sunbeam, kneading, longLunch, impulseBuyer, favourite, oldHabits } = config.tricks;
  return {
    sunbeamMultiplier: sunbeam.multiplier,
    sunbeamAfterSeconds: sunbeam.secondsWithoutPet,
    secondsToSunbeam: secondsToSunbeam(state),
    kneadingMultiplier: kneading.multiplier,
    lunchSeconds: longLunch.seconds,
    lunchCountsAs: longLunch.share,
    zoomiesDiscount: impulseBuyer.discount,
    favourite: state.forever.favourite,
    favouriteMultiplier: favourite.multiplier,
    othersShare: favourite.others,
    giftShare: oldHabits.shareOfGift,
    rememberedPath: state.life.oldPath,
    pathToRemember: currentPath(state),
  };
}
