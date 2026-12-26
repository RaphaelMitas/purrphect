import { clipLength, type Frame, frameAt, frameNamed, startOf } from "./atlas";
import { LARGE_LIGHT, LIGHT_BURSTS_AT } from "./light";
import { VIEW } from "./scenery";
import type { World } from "./world";

export type Reset = "nextLife" | "newUniverse";

export interface Resetting {
  kind: Reset;
  time: number;
  dropped: number;
  revealed: boolean;
}

const FIRST_LANDING_FRAME = 5;
export const STRIKE_MS = clipLength("fx/pile");
const FALLEN_MS = STRIKE_MS + clipLength("fx/pileFall");
const BURST_MS = { nextLife: FALLEN_MS + 500, newUniverse: FALLEN_MS + 820 };
const CALM = { burst: 900, end: 1050 };
const CLATTER_STARTS_IN_SOUND_MS = 450;
const GLOW_MS = 360;
const KITTEN_GLOW_MS = 130;
const FALLING_THINGS = [
  { clip: "fx/pile", from: 0 },
  { clip: "fx/pileFall", from: STRIKE_MS },
  { clip: "fx/dust", from: STRIKE_MS + startOf("fx/pileFall", FIRST_LANDING_FRAME) },
];
const RAIN = { drops: 40, every: 30, width: 116, golden: 0.618 };
const GRAVITY = 0.0004;
const PLACE_FALLS_AFTER_MS = 2700;
const PLACE_GRAVITY = 0.0009;
const SHAKE = { every: 40, offsets: [2, -2, 2, -1, 1] };

function burstOf({ resetting, still }: World): number {
  "worklet";
  return still ? CALM.burst : BURST_MS[resetting?.kind ?? "nextLife"];
}

export function startReset(world: World, kind: Reset) {
  "worklet";
  world.resetting = { kind, time: 0, dropped: 0, revealed: false };
  world.action = "idle";
  world.actionTime = 0;
  world.popups = [];
  world.ready = false;
  world.walkers = [];
  world.untidy = world.shelf.length > 0;
}

export function skipReset(world: World) {
  "worklet";
  if (world.resetting) world.resetting.time = Math.max(world.resetting.time, burstOf(world) - 1);
}

function rainTreats(world: World, resetting: Resetting) {
  "worklet";
  const due = Math.min(RAIN.drops, Math.floor((resetting.time - STRIKE_MS) / RAIN.every));
  for (; resetting.dropped < due; resetting.dropped++) {
    const across = (resetting.dropped * RAIN.golden) % 1;
    world.particles.push({
      sprite: "icon/treat",
      x: (across - 0.5) * RAIN.width,
      y: -10,
      vx: 0,
      vy: 0.16,
      weight: GRAVITY,
      age: 0,
      life: 1600,
    });
  }
}

export function stepReset(world: World, ms: number) {
  "worklet";
  const { resetting, still } = world;
  if (!resetting) return { revealed: false, clatters: false, settled: false };
  const before = resetting.time;
  resetting.time += ms;
  const burst = burstOf(world);
  const soundDue = (still ? burst : STRIKE_MS) - CLATTER_STARTS_IN_SOUND_MS;
  const clatters = !resetting.revealed && before < soundDue && resetting.time >= soundDue;
  const revealed = !resetting.revealed && resetting.time >= burst;
  if (revealed) {
    world.form = "kitten";
    if (!still) world.missing = world.shelf.map(({ picture }) => picture);
    resetting.revealed = true;
  }
  if (!still && !resetting.revealed) rainTreats(world, resetting);
  const settled = resetting.time >= (still ? CALM.end : burst + clipLength(LARGE_LIGHT) - LIGHT_BURSTS_AT);
  if (settled) {
    world.resetting = null;
    world.actionTime = 0;
  }
  return { revealed, clatters, settled };
}

export function resettingCat(world: World, { time, revealed }: Resetting): Frame {
  "worklet";
  const { form, still } = world;
  const left = burstOf(world) - time;
  if (revealed) return frameNamed("cat/kitten/idle/0");
  if (left < KITTEN_GLOW_MS) return frameNamed("cat/kitten/silhouette");
  if (still) return frameNamed(`cat/${form}/idle/0`);
  if (left < GLOW_MS) return frameNamed(`cat/${form}/silhouette`);
  const swipe = `cat/${form}/swipe`;
  return time < clipLength(swipe) ? frameAt(swipe, time) : frameAt(`cat/${form}/idle`, time);
}

export function resetLight(world: World, { time }: Resetting): Frame | null {
  "worklet";
  const lightTime = time - burstOf(world) + LIGHT_BURSTS_AT;
  return world.still || lightTime < 0 ? null : frameAt(LARGE_LIGHT, lightTime);
}

export function isDark(world: World): boolean {
  "worklet";
  const { resetting } = world;
  return resetting !== null && !resetting.revealed && resetLight(world, resetting) !== null;
}

export function fallingThings(world: World): Frame[] {
  "worklet";
  const { resetting, still } = world;
  if (!resetting || resetting.revealed) return [];
  const time = still ? 0 : resetting.time;
  return FALLING_THINGS.filter(({ clip, from }) => time >= from && time < from + clipLength(clip)).map(
    ({ clip, from }) => frameAt(clip, time - from),
  );
}

export function shakeOf({ resetting, still }: World): number {
  "worklet";
  if (!resetting || still) return 0;
  const since = resetting.time - (resetting.revealed ? BURST_MS[resetting.kind] : STRIKE_MS);
  return SHAKE.offsets[Math.floor(since / SHAKE.every)] ?? 0;
}

export function placeFall({ resetting, still }: World): number {
  "worklet";
  if (resetting?.kind !== "newUniverse" || still || resetting.revealed) return 0;
  const falling = Math.max(0, resetting.time - PLACE_FALLS_AFTER_MS);
  return Math.min(VIEW.height, Math.round((PLACE_GRAVITY * falling * falling) / 2));
}
