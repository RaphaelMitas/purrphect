import { type Brush, put } from "@/parcels/brush";
import type { Slot } from "@/parcels/layout";
import { atlasFrom } from "@/scene/atlas";
import data from "../../assets/rooms/atlas.json";
import { HOUSE, type Piece } from "./pieces";

const { frameNamed, hasFrame, frameAt, frameOnce, clipLength } = atlasFrom(data);

export const openingLasts = clipLength("room/mouse/opening");

const pictureAt = (name: string, time: number) => {
  "worklet";
  return hasFrame(name) ? frameNamed(name) : frameAt(name, time);
};

export function drawPieces(brush: Brush, pieces: Piece[], { x, y, points }: Slot, time: number, alpha = 1) {
  "worklet";
  for (const piece of pieces) {
    const at = { x: x + piece.x * points, y: y + piece.y * points, points };
    put(brush, pictureAt(piece.picture, time), at, { alpha });
  }
}

export function drawSky(brush: Brush, width: number, points: number) {
  "worklet";
  const tile = frameNamed("house/sky");
  const reach = Math.ceil(width / 2 / points / HOUSE.skyTile);
  for (let i = -reach; i <= reach; i++) put(brush, tile, { x: width / 2 + i * HOUSE.skyTile * points, y: 0, points });
}

export function drawOpening(brush: Brush, room: string, slot: Slot, time: number) {
  "worklet";
  put(brush, time < 0 ? frameAt(`room/${room}/closed`, 0) : frameOnce(`room/${room}/opening`, time), slot);
}
