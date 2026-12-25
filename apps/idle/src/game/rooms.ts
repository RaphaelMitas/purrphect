import { config, type FollowerId, followerIds } from "./config";
import type { GameState } from "./state";

const { opensAfterParcels } = config.rooms;

export const roomIds = [...followerIds].sort((a, b) => opensAfterParcels[a] - opensAfterParcels[b]);

export const roomOpen = ({ forever }: GameState, id: FollowerId) => forever.parcelsOpened >= opensAfterParcels[id];

export const nextRoom = (state: GameState) => roomIds.find((id) => !roomOpen(state, id)) ?? null;

export function parcelsToNextRoom(state: GameState) {
  const next = nextRoom(state);
  return next && opensAfterParcels[next] - state.forever.parcelsOpened;
}
