import type { FollowerId, TrickId } from "@/game/config";
import { formatShare } from "@/game/format";
import type { GameState } from "@/game/state";
import { favouriteEffect, knownTricks, trickNumbers } from "@/game/tricks";
import { basksInSunbeam, wears } from "@/game/view";
import type { Messages } from "@/i18n/en";

export const namesOf = (tricks: string[], t: Messages) =>
  knownTricks(tricks)
    .map((trick) => t.tricks.each[trick].name)
    .join(", ");

export function whatItDoes(state: GameState, trick: TrickId, t: Messages) {
  const numbers = trickNumbers(state);
  return t.tricks.effects[trick]({
    seconds: numbers.sunbeamAfterSeconds,
    basking: numbers.sunbeamMultiplier,
    kneading: numbers.kneadingMultiplier,
    lunchHours: numbers.lunchCountsAs,
    discount: numbers.zoomiesDiscount,
    favourite: numbers.favouriteMultiplier,
    others: formatShare(numbers.othersShare, t.locale),
    kept: Math.round(numbers.giftShare * 100),
  });
}

export const effectOf = (state: GameState, id: FollowerId, t: Messages) =>
  t.tricks.favourite.effect(
    formatShare(favouriteEffect(state, id), t.locale),
    formatShare(favouriteEffect(state, id, true), t.locale),
  );

function habits(state: GameState, t: Messages) {
  const { rememberedPath, pathToRemember } = trickNumbers(state);
  const { remembers, willRemember, nothingToRemember } = t.tricks.habits;
  if (wears(state, "oldHabits"))
    return rememberedPath ? remembers(t.evolution.paths[rememberedPath]) : nothingToRemember;
  return pathToRemember ? willRemember(t.evolution.paths[pathToRemember]) : null;
}

export function howItStands(state: GameState, trick: TrickId, t: Messages) {
  if (trick === "favourite") {
    const { favourite } = state.forever;
    return `${t.followerShort[favourite]}: ${effectOf(state, favourite, t)}`;
  }
  if (trick === "oldHabits") return habits(state, t);
  if (trick !== "sunbeam" || !wears(state, "sunbeam")) return null;
  return basksInSunbeam(state)
    ? t.tricks.sunbeam.on
    : t.tricks.sunbeam.in(Math.ceil(trickNumbers(state).secondsToSunbeam));
}
