import { config, type FollowerId, type FormId, type PairId, type PlaceId } from "@/game/config";
import { clipLength, startOf } from "./atlas";
import { type Belonging, isExpected, nextErrand, putDown, settle } from "./belongings";
import { LIGHT_BURSTS_AT } from "./light";
import { random } from "./random";
import { type Resetting, stepReset } from "./reset";
import { catSpot, type Lane, laneBesideHer, openLanes } from "./scenery";

export interface Walker {
  id: FollowerId;
  lane: number;
  y: number;
  from: number;
  stop: number;
  x: number;
  phase: "in" | "waiting" | "out";
  age: number;
  cargo: string | null;
}

export type Surroundings = Pick<
  World,
  | "place"
  | "crew"
  | "pairs"
  | "delivery"
  | "zoomies"
  | "ready"
  | "cosmic"
  | "waiting"
  | "courier"
  | "shelf"
  | "sunny"
  | "kneads"
>;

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
  action: "idle" | "pet" | "knead" | "habit";
  actionTime: number;
  untouched: number;
  habitAfter: number;
  crew: FollowerId[];
  pairs: PairId[];
  invited: FollowerId[];
  walkers: Walker[];
  walkerDue: number;
  delivery: string;
  waiting: number;
  stacked: number | null;
  courier: FollowerId | null;
  shelf: Belonging[];
  sunny: boolean;
  kneads: boolean;
  missing: string[];
  untidy: boolean;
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
export const PAT_CLIP = "follower/human/pat";
const HAND_ON_HER = { from: startOf(PAT_CLIP, 2), until: startOf(PAT_CLIP, 3) };
const LANE_BESIDE_HER = -1;
const LANE_OF_PORTERS = -2;
const GUESTS_WAIT_FOR_THE_NOTICE_MS = 2700;
const POPUP_MS = 600;
const KNEADS_ON_MS = 1200;
const MAX_POPUPS = 8;
const MAX_PARTICLES = 40;
const SPARKLES = ["fx/spark", "fx/star"];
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
    pairs: [],
    invited: [],
    walkers: [],
    walkerDue: 400,
    delivery: "",
    waiting: 0,
    stacked: null,
    courier: null,
    shelf: [],
    sunny: false,
    kneads: false,
    missing: [],
    untidy: false,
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
  world.stacked = Math.min(world.stacked ?? world.waiting, world.waiting);
}

export function setStill(world: World, still: boolean) {
  "worklet";
  world.still = still;
  world.walkers = [];
  if (still) settle(world);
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

function sendHeart(world: World, x: number, y: number) {
  "worklet";
  if (world.still || world.particles.length >= MAX_PARTICLES) return;
  world.particles.push({ sprite: "fx/heart", x, y, vx: 0, vy: -0.018, weight: 0, age: 0, life: 700 });
}

export function petted(world: World, text: string) {
  "worklet";
  if (world.evolving || world.resetting) return;
  const stillHappy = world.action === "pet" && world.actionTime < clipLength(`cat/${world.form}/pet`) * 0.6;
  const goesOn = world.kneads ? world.action === "knead" : stillHappy;
  if (!goesOn) {
    world.action = world.kneads ? "knead" : "pet";
    world.actionTime = 0;
  }
  world.untouched = 0;
  const cat = catSpot(world.place, world.form);
  pop(world, text, cat.x + random(world, 24, 34), cat.y - random(world, 40, 52));
  sendHeart(world, cat.x + random(world, -26, 20), cat.y - random(world, 26, 40));
}

export function startEvolution(world: World, to: FormId) {
  "worklet";
  world.evolving = { to, time: 0 };
  world.popups = [];
  world.walkers = [];
}

function burstTime(world: World): number {
  "worklet";
  return world.still ? CALM_EVOLUTION_MS / 2 : LIGHT_BURSTS_AT;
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

function isDone({ form, action, actionTime, untouched }: World): boolean {
  "worklet";
  if (action === "idle") return false;
  return action === "knead" ? untouched >= KNEADS_ON_MS : actionTime >= clipLength(`cat/${form}/${action}`);
}

function stepCat(world: World, ms: number) {
  "worklet";
  world.untouched += ms;
  world.actionTime += ms * (world.zoomies && world.action === "idle" ? 3 : 1);
  if (isDone(world)) {
    world.action = "idle";
    world.actionTime = 0;
  }
  if (world.untouched < world.habitAfter || world.still || world.zoomies || world.action !== "idle") return;
  world.action = "habit";
  world.actionTime = 0;
  world.untouched = 0;
  world.habitAfter = random(world, 40_000, 90_000);
}

export function invite(world: World, guests: FollowerId[]) {
  "worklet";
  world.invited = guests;
  if (world.still) world.walkers = world.walkers.filter(({ id }) => id === "human");
  world.walkerDue = GUESTS_WAIT_FOR_THE_NOTICE_MS;
}

function enter(world: World, id: FollowerId, index: number, { y, from, stop }: Lane, cargo: string | null = null) {
  "worklet";
  const { still } = world;
  world.walkers.push({
    id,
    lane: index,
    y,
    from,
    stop,
    x: still ? stop : from,
    phase: still ? "waiting" : "in",
    age: 0,
    cargo,
  });
}

function sendWalker(world: World) {
  "worklet";
  const lanes = openLanes(world.place, world.form, (world.stacked ?? 0) > 0).map((lane, index) => ({ ...lane, index }));
  const free = lanes.filter(({ index }) => world.walkers.every((walker) => walker.lane !== index));
  const idle = world.crew.filter(
    (id) => id !== "human" && !isExpected(world, id) && world.walkers.every((walker) => walker.id !== id),
  );
  const lane = free[Math.floor(random(world, 0, free.length))];
  const guest = world.invited.find((id) => idle.includes(id));
  const id = guest ?? idle[Math.floor(random(world, 0, idle.length))];
  if (!lane || !id) return;
  world.invited = world.invited.filter((other) => other !== id);
  enter(world, id, lane.index, lane);
}

function friendIsHere(world: World, id: FollowerId): boolean {
  "worklet";
  return world.pairs.some((pair) => {
    const friends: FollowerId[] = config.pairs.animals[pair];
    return friends.includes(id) && world.walkers.some((other) => other.id !== id && friends.includes(other.id));
  });
}

export function isPatting({ id, phase, age }: Walker): boolean {
  "worklet";
  return id === "human" && phase === "waiting" && age >= HAND_OVER_MS;
}

export function feelsHisHand({ walkers, still }: World): boolean {
  "worklet";
  const human = walkers.find(isPatting);
  if (!human || still) return false;
  const time = (human.age - HAND_OVER_MS) % clipLength(PAT_CLIP);
  return time >= HAND_ON_HER.from && time < HAND_ON_HER.until;
}

function handOver(world: World, walker: Walker) {
  "worklet";
  if (walker.cargo) {
    putDown(world, walker.cargo);
    return;
  }
  pop(world, world.delivery, walker.x, walker.y - 28);
  if (friendIsHere(world, walker.id)) sendHeart(world, walker.x + Math.sign(walker.from) * 12, walker.y - 20);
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
    const stride = ART_PIXELS_PER_MS * ms * (world.zoomies || world.missing.length > 0 ? 2 : 1);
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
  if (walker.age < WAIT_MS || walker.id === "human") return;
  if (world.still) walker.age = -2000;
  else walker.phase = "out";
}

function stepWalkers(world: World, ms: number) {
  "worklet";
  if (world.crew.includes("human") && world.walkers.every(({ id }) => id !== "human"))
    enter(world, "human", LANE_BESIDE_HER, laneBesideHer(world.place, world.form));
  const errand = nextErrand(world);
  if (errand) enter(world, errand.id, LANE_OF_PORTERS, errand.lane, errand.cargo);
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
  if (!world.evolving && !world.resetting) {
    stepCat(world, ms);
    stepWalkers(world, ms);
  }
  stepEffects(world, ms);
  const tidied = world.untidy && !world.resetting && world.missing.length === 0;
  if (tidied) world.untidy = false;
  return {
    revealed: evolution.revealed || reset.revealed,
    settled: evolution.settled || reset.settled,
    clatters: reset.clatters,
    tidied,
    stacked: world.stacked ?? 0,
  };
}

export function isLively(world: World): boolean {
  "worklet";
  if (world.evolving || world.resetting) return true;
  return world.popups.length > 0 || world.particles.length > 0 || world.action === "pet" || world.action === "knead";
}
