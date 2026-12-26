import type { FollowerId, FormId } from "@/game/config";
import { findProgress, findsOf, isGreat, setsInPlay } from "@/game/parcels";
import { openRooms, roomIds, roomOpen } from "@/game/rooms";
import type { GameState } from "@/game/state";
import { standPicture } from "@/parcels/artwork";
import { sizeOf } from "@/scene/scenery";
import plan from "../../assets/rooms/rooms.json";

interface Spot {
  x: number;
  y: number;
}

export interface Piece extends Spot {
  picture: string;
}

export interface Whereabouts extends Piece {
  room: FollowerId | null;
  isBehind: boolean;
}

interface Place extends Spot {
  layer: string;
  needs: string | null;
}

interface Room extends Spot {
  epic: Spot;
  legendary: Spot & { mimiInsideAtRank: number | null };
  animal: Spot;
  mimi: (Place & { pose: string })[];
  visits: Record<"small" | "large", Place[]>;
}

export const ROOMS: Record<FollowerId, Room> = plan.rooms;
const OUTSIDE: Record<FormId, Spot[]> = plan.outside;
const TOO_LARGE: Partial<Record<FormId, Record<"face" | "paw", Spot & { layer: string; notIn: string[] }>>> =
  plan.inside;

export const HOUSE = { width: plan.width, height: plan.height, skyTile: plan.skyTile };
export const ROOM = plan.room;

const fromPlan = ({ sprite, x, y }: Spot & { sprite: string }): Piece => ({ picture: sprite, x, y });

const rankOf = (state: GameState, id: FollowerId, rarity: "epic" | "legendary") =>
  Math.max(
    ...findsOf(id)
      .filter((find) => find.rarity === rarity)
      .map((find) => findProgress(state, find).rank),
  );

function liesInItsFind(state: GameState, room: FollowerId) {
  const { mimiInsideAtRank } = ROOMS[room].legendary;
  return mimiInsideAtRank !== null && rankOf(state, room, "legendary") >= mimiInsideAtRank;
}

export const placesSheIsIn = (state: GameState) =>
  1 + openRooms(state).filter((room) => liesInItsFind(state, room)).length;

function posesIn(room: FollowerId, form: FormId): (Place & { pose: string })[] {
  const { mimi, visits } = ROOMS[room];
  if (form === "kitten") return mimi;
  const parts = TOO_LARGE[form];
  if (!parts) return visits[sizeOf(form)].map((place) => ({ ...place, pose: "sit" }));
  return (["face", "paw"] as const)
    .filter((pose) => !parts[pose].notIn.includes(room))
    .map((pose) => ({ ...parts[pose], pose, needs: null }));
}

export function placesForMimi(state: GameState): Whereabouts[] {
  const { form } = state.life;
  const inside = openRooms(state)
    .filter((room) => !liesInItsFind(state, room))
    .flatMap((room) => {
      const { x, y } = ROOMS[room];
      return posesIn(room, form)
        .filter(({ needs }) => needs === null || rankOf(state, room, "epic") > 0)
        .map(({ pose, layer, ...spot }) => ({
          room,
          picture: `mimi/${form}/${pose}`,
          isBehind: layer !== "front",
          x: x + spot.x,
          y: y + spot.y,
        }));
    });
  if (form === "kitten" && inside.length > 0) return inside;
  const outside = OUTSIDE[form].map(({ x, y }) => ({
    room: null,
    picture: `mimi/${form}/sit`,
    isBehind: false,
    x,
    y,
  }));
  return [...inside, ...outside];
}

export function placeSomewhereNew(state: GameState, last: Whereabouts | null, chance: number): Whereabouts | null {
  const places = placesForMimi(state);
  const others = places.filter(({ x, y }) => x !== last?.x || y !== last.y);
  const choices = others.length > 0 ? others : places;
  return choices[Math.floor(chance * choices.length)] ?? null;
}

export function piecesOfRoom(state: GameState, id: FollowerId): Piece[] {
  const room = ROOMS[id];
  const finds = setsInPlay(state).includes(id) ? findsOf(id) : [];
  return [
    ...finds.flatMap((find) => {
      if (!isGreat(find.rarity)) return [];
      const { x, y } = room[find.rarity];
      const { rank } = findProgress(state, find);
      return [{ picture: rank > 0 ? standPicture(find.id, rank) : `stand/${find.id}/missing`, x, y }];
    }),
    { picture: `home/${id}`, ...room.animal },
  ];
}

function furnished(state: GameState, id: FollowerId, mimi: Whereabouts | null): Piece[] {
  const { x, y } = ROOMS[id];
  if (!roomOpen(state, id)) return [{ picture: `room/${id}/closed`, x, y }];
  const her = mimi?.room === id ? [mimi] : [];
  return [
    { picture: `room/${id}/open`, x, y },
    ...her.filter(({ isBehind }) => isBehind),
    ...piecesOfRoom(state, id).map((piece) => ({ ...piece, x: x + piece.x, y: y + piece.y })),
    ...her.filter(({ isBehind }) => !isBehind),
  ];
}

export const piecesOfHouse = (state: GameState, mimi: Whereabouts | null): Piece[] => [
  ...[...plan.behind, ...plan.house].map(fromPlan),
  ...roomIds.flatMap((id) => furnished(state, id, mimi)),
  ...plan.garden.map(fromPlan),
  ...(mimi && mimi.room === null ? [mimi] : []),
];
