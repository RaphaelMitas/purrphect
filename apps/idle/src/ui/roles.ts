import { big } from "@/game/big";
import { config, type FollowerId, followerIds, type PairId, pairIds } from "@/game/config";
import { formatFactor } from "@/game/format";
import type { GameState } from "@/game/state";
import { currentRoles, paired, roleMultiplier, works } from "@/game/view";
import type { Messages } from "@/i18n/en";

const LEVELS_BEFORE_A_PAIR = 5;

export function roleOf(state: GameState, id: FollowerId, t: Messages) {
  const { mousePerOtherKind, raccoonAway, dogNeighbours, humanPatsPerSecond } = currentRoles(state);
  return t.roles[id]({
    others: followerIds.filter((other) => other !== "mouse" && works(state, other)).length,
    each: formatFactor(big(mousePerOtherKind), t.locale),
    together: formatFactor(big(roleMultiplier(state, "mouse")), t.locale),
    away: raccoonAway,
    neighbours: dogNeighbours,
    pats: humanPatsPerSecond,
    longer: config.roles.rabbitZoomiesSeconds,
  });
}

const friendsIn = (pair: PairId): FollowerId[] => config.pairs.animals[pair];

export const pairOf = (state: GameState, id: FollowerId) =>
  pairIds.find((pair) => friendsIn(pair).includes(id) && paired(state, pair)) ?? null;

export function almostPairedWith({ life }: GameState, id: FollowerId) {
  const isNear = (each: FollowerId) => life.followers[each] >= config.pairs.level - LEVELS_BEFORE_A_PAIR;
  if (life.followers[id] >= config.pairs.level || !isNear(id)) return null;
  const partner = pairIds
    .map(friendsIn)
    .find((friends) => friends.includes(id))
    ?.find((other) => other !== id);
  return partner && isNear(partner) ? partner : null;
}
