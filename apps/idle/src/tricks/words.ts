import { config, type FollowerId, type TrickId } from "@/game/config";
import { formatShare } from "@/game/format";
import type { GameState } from "@/game/state";
import { favouriteEffect, knownTricks } from "@/game/tricks";
import { basksInSunbeam, currentPath, secondsToSunbeam, wears } from "@/game/view";
import type { Messages } from "@/i18n/en";

export const namesOf = (tricks: string[], t: Messages) =>
  knownTricks(tricks)
    .map((trick) => t.tricks.each[trick].name)
    .join(", ");

export function whatItDoes(trick: TrickId, t: Messages) {
  const { sunbeam, kneading, longLunch, impulseBuyer, favourite, oldHabits } = config.tricks;
  return t.tricks.effects[trick]({
    seconds: sunbeam.secondsWithoutPet,
    basking: sunbeam.multiplier,
    kneading: kneading.multiplier,
    lunchHours: longLunch.share,
    discount: impulseBuyer.discount,
    favourite: favourite.multiplier,
    others: formatShare(favourite.others, t.locale),
    kept: Math.round(oldHabits.shareOfGift * 100),
  });
}

export const effectOf = (state: GameState, id: FollowerId, t: Messages) =>
  t.tricks.favourite.effect(
    formatShare(favouriteEffect(state, id), t.locale),
    formatShare(favouriteEffect(state, id, true), t.locale),
  );

function habits(state: GameState, t: Messages) {
  const { oldPath } = state.life;
  const path = currentPath(state);
  const { remembers, willRemember, nothingToRemember } = t.tricks.habits;
  if (wears(state, "oldHabits")) return oldPath ? remembers(t.evolution.paths[oldPath]) : nothingToRemember;
  return path ? willRemember(t.evolution.paths[path]) : null;
}

export function howItStands(state: GameState, trick: TrickId, t: Messages) {
  if (trick === "favourite") {
    const { favourite } = state.forever;
    return `${t.followerShort[favourite]}: ${effectOf(state, favourite, t)}`;
  }
  if (trick === "oldHabits") return habits(state, t);
  if (trick !== "sunbeam" || !wears(state, "sunbeam")) return null;
  return basksInSunbeam(state) ? t.tricks.sunbeam.on : t.tricks.sunbeam.in(Math.ceil(secondsToSunbeam(state)));
}
