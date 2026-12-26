import type { FormId } from "@/game/config";
import { frameAt, frameNamed } from "@/tricks/artwork";
import { frameNamed as frameOfSprites } from "./atlas";
import { type Drawn, standing } from "./drawn";
import { catSpot, sizeOf } from "./scenery";
import type { World } from "./world";

const PAWS_THAT_HARDLY_SHOW: Partial<Record<FormId, { x: number; y: number }>> = {
  loaf: { x: -12, y: 15 },
  household: { x: -24, y: 14 },
};
const TREAD_MS = 660;
const PRESS_MS = 220;
const STRIDE = 8;

export function isKneading({ action, evolving, resetting }: World): boolean {
  "worklet";
  return action === "knead" && !evolving && !resetting;
}

function isInTheSun({ sunny, evolving, resetting }: World): boolean {
  "worklet";
  return sunny && !evolving && !resetting;
}

export function drawKneading(world: World): Drawn[] {
  "worklet";
  if (!isKneading(world)) return [];
  const { x, y } = catSpot(world.place, world.form);
  return [standing(frameAt(`cat/${world.form}/knead`, world.still ? 0 : world.actionTime), x, y)];
}

export function drawPawprint(world: World): Drawn[] {
  "worklet";
  const paws = PAWS_THAT_HARDLY_SHOW[world.form];
  if (!isKneading(world) || !paws) return [];
  const { x, y } = catSpot(world.place, world.form);
  const time = world.still ? 0 : world.actionTime;
  const side = Math.floor(time / TREAD_MS) % 2 === 0 ? -1 : 1;
  const lifted = time % TREAD_MS < PRESS_MS ? 2 : 0;
  return [standing(frameOfSprites("icon/nextLife"), x + paws.x + side * STRIDE, y + paws.y - lifted)];
}

export function drawSunOnTheFloor(world: World): Drawn[] {
  "worklet";
  if (!isInTheSun(world)) return [];
  const { x, y } = catSpot(world.place, world.form);
  return [standing(frameNamed(`fx/sunbeam/${sizeOf(world.form)}/floor`), x, y)];
}

export function drawSunbeam(world: World): Drawn[] {
  "worklet";
  if (!isInTheSun(world)) return [];
  const { x, y } = catSpot(world.place, world.form);
  return [standing(frameAt(`fx/sunbeam/${sizeOf(world.form)}`, world.still ? 0 : world.actionTime), x, y)];
}
