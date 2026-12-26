import { big } from "@/game/big";
import { config, type FollowerId } from "@/game/config";
import { formatFactor } from "@/game/format";
import type { GameState } from "@/game/state";
import { currentRoles, roomHelps, works, zoomiesMultiplier } from "@/game/view";
import type { Messages } from "@/i18n/en";

export function whatRoomDoes(state: GameState, id: FollowerId, t: Messages) {
  const { roles } = config;
  const { secondsPaidPerDemand, strongerZoomies } = config.rooms;
  const doubled = currentRoles(state);
  const zoomies = zoomiesMultiplier(state) - (roomHelps(state, "rabbit") ? strongerZoomies : 0);
  const changes: Record<FollowerId, [before: number, now: number]> = {
    pigeon: [0, secondsPaidPerDemand / 60],
    mouse: [roles.mousePerOtherKind, doubled.mousePerOtherKind],
    raccoon: [roles.raccoonAway, doubled.raccoonAway],
    human: [roles.humanPatsPerSecond, doubled.humanPatsPerSecond],
    dog: [roles.dogNeighbours, doubled.dogNeighbours],
    rabbit: [zoomies, zoomies + strongerZoomies],
  };
  const [before, now] = changes[id];
  const line = t.home.helps[id]({ before: formatFactor(big(before), t.locale), now: formatFactor(big(now), t.locale) });
  return works(state, id) ? line : `${line} ${t.home.whenHired}`;
}
