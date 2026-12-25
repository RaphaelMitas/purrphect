import type { FollowerId, FormId, PlaceId } from "@/game/config";
import { clipLength, startOf } from "./atlas";
import { type Resetting, stepReset } from "./reset";
import { catSpot, openLanes } from "./scenery";

export interface Walker {
  id: FollowerId;
  lane: number;
  y: number;
  from: number;
  stop: number;
  x: number;
  phase: "in" | "waiting" | "out";
  age: number;
}

export type Surroundings = Pick<World, "place" | "crew" | "delivery" | "zoomies" | "ready" | "cosmic">;

interface Popup {
  text: string;
  x: number;
  y: number;
  age: number;
}

interface Particle {
  sprite: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  weight: number;
  age: number;
  life: number;
}

export interface World {
  place: PlaceId;
  form: FormId;
  action: "idle" | "pet" | "habit";
  actionTime: number;
  untouched: number;
  habitAfter: number;
  crew: FollowerId[];
  walkers: Walker[];
  walkerDue: number;
  delivery: string;
  popups: Popup[];
  particles: Particle[];
  evolving: { to: FormId; time: number } | null;
  resetting: Resetting | null;
  cosmic: FormId[];
  ready: boolean;
  zoomies: boolean;
  still: boolean;
  seed: number;
}

const ART_PIXELS_PER_MS = 0.024;
const WAIT_MS = 1100;
export const HAND_OVER_MS = 350;
const POPUP_MS = 600;
const MAX_POPUPS = 8;
const MAX_PARTICLES = 40;
const SPARKLES = ["fx/spark", "fx/star"];
const BURST_FRAME = 7;
export const CALM_EVOLUTION_MS = 300;

export function newWorld(place: PlaceId, form: FormId, seed: number): World {
  return {
    place,
    form,
    action: "idle",
    actionTime: 0,
    untouched: 0,
    habitAfter: 20_000,
    crew: [],
    walkers: [],
    walkerDue: 400,
    delivery: "",
    popups: [],
    particles: [],
    evolving: null,
    resetting: null,
    cosmic: [],
    ready: false,
    zoomies: false,
    still: false,
    seed,
  };
}

export function describe(world: World, surroundings: Surroundings) {
  "worklet";
  if (world.place !== surroundings.place) world.walkers = [];
  Object.assign(world, surroundings);
}

export function setStill(world: World, still: boolean) {
  "worklet";
  world.still = still;
  world.walkers = [];
}

function random(world: World, from: number, to: number): number {
  "worklet";
  world.seed = (world.seed * 16807) % 2147483647;
  return from + (world.seed / 2147483647) * (to - from);
}

function pop(world: World, text: string, x: number, y: number) {
  "worklet";
  if (text === "") return;
  world.popups.push({ text, x, y, age: 0 });
  if (world.popups.length > MAX_POPUPS) world.popups.shift();
}

export function sparkle(world: World, count: number) {
  "worklet";
  if (world.still) return;
  const cat = catSpot(world.place, world.form);
  for (let i = 0; i < count && world.particles.length < MAX_PARTICLES; i++) {
    const angle = random(world, 0, Math.PI * 2);
    const speed = random(world, 0.03, 0.06);
    world.particles.push({
      sprite: SPARKLES[i % SPARKLES.length] ?? "fx/spark",
      x: cat.x + Math.cos(angle) * 20,
      y: cat.y - 26 + Math.sin(angle) * 16,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      weight: 0.00004,
      age: 0,
      life: random(world, 400, 800),
    });
  }
}

export function petted(world: World, text: string) {
  "worklet";
  if (world.evolving || world.resetting) return;
  const stillHappy = world.action === "pet" && world.actionTime < clipLength(`cat/${world.form}/pet`) * 0.6;
  if (!stillHappy) {
    world.action = "pet";
    world.actionTime = 0;
  }
  world.untouched = 0;
  const cat = catSpot(world.place, world.form);
  pop(world, text, cat.x + random(world, 24, 34), cat.y - random(world, 40, 52));
  if (world.still || world.particles.length >= MAX_PARTICLES) return;
  world.particles.push({
    sprite: "fx/heart",
    x: cat.x + random(world, -26, 20),
    y: cat.y - random(world, 26, 40),
    vx: 0,
    vy: -0.018,
    weight: 0,
    age: 0,
    life: 700,
  });
}

export function startEvolution(world: World, to: FormId) {
  "worklet";
  world.evolving = { to, time: 0 };
  world.popups = [];
  world.walkers = [];
}

function burstTime(world: World): number {
  "worklet";
  return world.still ? CALM_EVOLUTION_MS / 2 : startOf("fx/evolveLarge", BURST_FRAME);
}

export function skipToBurst(world: World) {
  "worklet";
  if (world.evolving) world.evolving.time = Math.max(world.evolving.time, burstTime(world) - 1);
}

function stepEvolution(world: World, ms: number): { revealed: boolean; settled: boolean } {
  "worklet";
  if (!world.evolving) return { revealed: false, settled: false };
  world.evolving.time += ms;
  const { to, time } = world.evolving;
  const revealed = world.form !== to && time >= burstTime(world);
  const settled = time >= (world.still ? CALM_EVOLUTION_MS : clipLength(`cat/${to}/evolve`));
  if (revealed) world.form = to;
  if (settled) {
    world.evolving = null;
    world.action = "idle";
    world.actionTime = 0;
  }
  return { revealed, settled };
}

function stepCat(world: World, ms: number) {
  "worklet";
  world.untouched += ms;
  world.actionTime += ms * (world.zoomies && world.action === "idle" ? 3 : 1);
  if (world.action !== "idle" && world.actionTime >= clipLength(`cat/${world.form}/${world.action}`)) {
    world.action = "idle";
    world.actionTime = 0;
  }
  if (world.untouched < world.habitAfter || world.still || world.zoomies || world.action !== "idle") return;
  world.action = "habit";
  world.actionTime = 0;
  world.untouched = 0;
  world.habitAfter = random(world, 40_000, 90_000);
}

function sendWalker(world: World) {
  "worklet";
  const lanes = openLanes(world.place, world.form).map((lane, index) => ({ ...lane, index }));
  const free = lanes.filter(({ index }) => world.walkers.every((walker) => walker.lane !== index));
  const idle = world.crew.filter((id) => world.walkers.every((walker) => walker.id !== id));
  const lane = free[Math.floor(random(world, 0, free.length))];
  const id = idle[Math.floor(random(world, 0, idle.length))];
  if (!lane || !id) return;
  world.walkers.push({
    id,
    lane: lane.index,
    y: lane.y,
    from: lane.from,
    stop: lane.stop,
    x: world.still ? lane.stop : lane.from,
    phase: world.still ? "waiting" : "in",
    age: 0,
  });
}

function handOver(world: World, walker: Walker) {
  "worklet";
  pop(world, world.delivery, walker.x, walker.y - 28);
  if (world.still || world.particles.length >= MAX_PARTICLES) return;
  const cat = catSpot(world.place, world.form);
  const flight = 500;
  const lift = 0.00025;
  const from = { x: walker.x, y: walker.y - 14 };
  world.particles.push({
    sprite: "fx/crumb",
    ...from,
    vx: (cat.x - from.x) / flight,
    vy: (cat.y - 8 - from.y) / flight - (lift * flight) / 2,
    weight: lift,
    age: 0,
    life: flight,
  });
}

function stepWalker(world: World, walker: Walker, ms: number) {
  "worklet";
  if (walker.phase !== "waiting") {
    const target = walker.phase === "out" ? walker.from : walker.stop;
    const stride = ART_PIXELS_PER_MS * ms * (world.zoomies ? 2 : 1);
    const left = target - walker.x;
    walker.x = Math.abs(left) <= stride ? target : walker.x + Math.sign(left) * stride;
    if (walker.x === walker.stop && walker.phase === "in") {
      walker.phase = "waiting";
      walker.age = 0;
    }
    return;
  }
  const before = walker.age;
  walker.age += ms;
  if (before < HAND_OVER_MS && walker.age >= HAND_OVER_MS) handOver(world, walker);
  if (walker.age < WAIT_MS) return;
  if (world.still) walker.age = -2000;
  else walker.phase = "out";
}

function stepWalkers(world: World, ms: number) {
  "worklet";
  world.walkerDue -= ms;
  if (world.walkerDue <= 0) {
    sendWalker(world);
    world.walkerDue = random(world, 700, 1800);
  }
  for (const walker of world.walkers) stepWalker(world, walker, ms);
  world.walkers = world.walkers.filter(({ phase, x, from }) => phase !== "out" || x !== from);
}

function stepEffects(world: World, ms: number) {
  "worklet";
  for (const popup of world.popups) popup.age += ms;
  world.popups = world.popups.filter(({ age }) => age < POPUP_MS);
  for (const particle of world.particles) {
    particle.age += ms;
    particle.x += particle.vx * ms;
    particle.y += particle.vy * ms;
    particle.vy += particle.weight * ms;
  }
  world.particles = world.particles.filter(({ age, life }) => age < life);
}

export function step(world: World, ms: number) {
  "worklet";
  const evolution = stepEvolution(world, ms);
  const reset = stepReset(world, ms);
  if (world.resetting) {
    for (const walker of world.walkers) stepWalker(world, walker, ms);
  } else if (!world.evolving) {
    stepCat(world, ms);
    stepWalkers(world, ms);
  }
  stepEffects(world, ms);
  return {
    revealed: evolution.revealed || reset.revealed,
    settled: evolution.settled || reset.settled,
    clatters: reset.clatters,
  };
}

export function isLively(world: World): boolean {
  "worklet";
  if (world.evolving || world.resetting) return true;
  return world.popups.length > 0 || world.particles.length > 0 || world.action === "pet";
}
