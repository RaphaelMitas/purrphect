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

export function drawHouse(brush: Brush, pieces: Piece[], { x, y, points }: Slot, width: number, time: number) {
  "worklet";
  const tile = HOUSE.skyTile * points;
  const first = Math.floor(-x / tile);
  const last = Math.ceil((width - x) / tile);
  for (let i = first; i <= last; i++) put(brush, frameNamed("house/sky"), { x: x + i * tile, y, points });
  drawPieces(brush, pieces, { x, y, points }, time);
}

export function drawOpening(brush: Brush, room: string, slot: Slot, time: number) {
  "worklet";
  put(brush, time < 0 ? frameAt(`room/${room}/closed`, 0) : frameOnce(`room/${room}/opening`, time), slot);
}
