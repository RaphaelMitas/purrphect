import { clipLength, type Frame, frameAt, frameNamed, startOf } from "./atlas";
import { VIEW } from "./scenery";
import type { World } from "./world";

export type Reset = "nextLife" | "newUniverse";

export interface Resetting {
  kind: Reset;
  time: number;
  dropped: number;
}

const STRIKE_MS = 2530;
const BURST_MS = { nextLife: 4030, newUniverse: 4350 };
const CALM = { burst: 900, end: 1050 };
const CLATTER_STARTS_IN_SOUND_MS = 450;
const LIGHT = "fx/evolveLarge";
const LIGHT_BURST_FRAME = 7;
const GLOW_MS = 360;
const KITTEN_GLOW_MS = 130;
const FALLING_THINGS = [
  { clip: "fx/pile", from: 0 },
  { clip: "fx/pileFall", from: STRIKE_MS },
  { clip: "fx/dust", from: 2890 },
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
  if (world.evolving) world.form = world.evolving.to;
  world.evolving = null;
  world.resetting = { kind, time: 0, dropped: 0 };
  world.action = "idle";
  world.actionTime = 0;
  world.popups = [];
  world.ready = false;
  if (world.still) world.walkers = [];
  for (const walker of world.walkers) walker.phase = "out";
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
  const passes = (moment: number) => {
    "worklet";
    return before < moment && resetting.time >= moment;
  };
  const burst = burstOf(world);
  if (!still && resetting.time < burst) rainTreats(world, resetting);
  const revealed = passes(burst);
  if (revealed) world.form = "kitten";
  const settled = resetting.time >= (still ? CALM.end : burst + clipLength(LIGHT) - startOf(LIGHT, LIGHT_BURST_FRAME));
  if (settled) {
    world.resetting = null;
    world.actionTime = 0;
  }
  const clatters = !revealed && passes((still ? burst : STRIKE_MS) - CLATTER_STARTS_IN_SOUND_MS);
  return { revealed, clatters, settled };
}

export function resettingCat(world: World, { time }: Resetting): Frame {
  "worklet";
  const { form, still } = world;
  const left = burstOf(world) - time;
  if (left <= 0) return frameNamed("cat/kitten/idle/0");
  if (left < KITTEN_GLOW_MS) return frameNamed("cat/kitten/silhouette");
  if (still) return frameNamed(`cat/${form}/idle/0`);
  if (left < GLOW_MS) return frameNamed(`cat/${form}/silhouette`);
  const swipe = `cat/${form}/swipe`;
  return time < clipLength(swipe) ? frameAt(swipe, time) : frameAt(`cat/${form}/idle`, time);
}

export function resetLight(world: World, { time }: Resetting): Frame | null {
  "worklet";
  const lightTime = time - burstOf(world) + startOf(LIGHT, LIGHT_BURST_FRAME);
  return world.still || lightTime < 0 ? null : frameAt(LIGHT, lightTime);
}

export function isDark(world: World): boolean {
  "worklet";
  const { resetting } = world;
  return resetting !== null && resetting.time < burstOf(world) && resetLight(world, resetting) !== null;
}

export function fallingThings(world: World): Frame[] {
  "worklet";
  const { resetting, still } = world;
  if (!resetting || resetting.time >= burstOf(world)) return [];
  const time = still ? 0 : resetting.time;
  return FALLING_THINGS.filter(({ clip, from }) => time >= from && time < from + clipLength(clip)).map(
    ({ clip, from }) => frameAt(clip, time - from),
  );
}

export function shakeOf({ resetting, still }: World): number {
  "worklet";
  if (!resetting || still) return 0;
  const burst = BURST_MS[resetting.kind];
  const since = resetting.time - (resetting.time < burst ? STRIKE_MS : burst);
  return SHAKE.offsets[Math.floor(since / SHAKE.every)] ?? 0;
}

export function placeFall({ resetting, still }: World): number {
  "worklet";
  if (resetting?.kind !== "newUniverse" || still || resetting.time >= BURST_MS.newUniverse) return 0;
  const falling = Math.max(0, resetting.time - PLACE_FALLS_AFTER_MS);
  return Math.min(VIEW.height, Math.round((PLACE_GRAVITY * falling * falling) / 2));
}
