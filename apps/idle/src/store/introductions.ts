import { storedState } from "@purrphect/ui/lib/stored-state";
import type { FollowerId } from "@/game/config";
import { openRooms, roomIds } from "@/game/rooms";
import type { GameState } from "@/game/state";

const introduced = storedState("seen.introductions", (raw): string[] => {
  const names: unknown = JSON.parse(raw ?? "[]");
  return Array.isArray(names) ? names.map(String) : [];
});

export function nextStranger<T extends string>(present: T[]): T | undefined {
  const stranger = present.find((name) => !introduced.read().includes(name));
  if (stranger) introduced.update((known) => [...known, stranger]);
  return stranger;
}

const roomsShown = storedState("seen.rooms", (raw) => Number(raw ?? 0));

export const roomToShow = (state: GameState) => openRooms(state)[roomsShown.read()] ?? null;

export const forgetRoomsStillClosed = (state: GameState) =>
  roomsShown.update((shown) => Math.min(shown || 0, openRooms(state).length));

export const markRoomShown = (id: FollowerId) => roomsShown.update((shown) => Math.max(shown, roomIds.indexOf(id) + 1));
