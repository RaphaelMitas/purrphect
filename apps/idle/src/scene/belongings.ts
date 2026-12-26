import { config, type FollowerId, type FormId, type PlaceId } from "@/game/config";
import { frameNamed as frameOfParcels } from "@/parcels/artwork";
import { frameNamed } from "./atlas";
import { type Drawn, standing } from "./drawn";
import { catSpot } from "./scenery";
import type { Walker, World } from "./world";

export interface Belonging {
  picture: string;
  isLegendary: boolean;
}

interface Spot {
  x: number;
  y: number;
}

const PARCEL = "parcel";
const EDGE = 88;
const FRONT = 218;
const TOWER: Spot[] = [
  { x: 0, y: 0 },
  { x: 1, y: -13 },
  { x: -1, y: -26 },
  { x: 17, y: 1 },
  { x: 18, y: -12 },
];
const HEAP: Spot[] = [
  { x: -10, y: 0 },
  { x: 10, y: 0 },
  { x: 0, y: -13 },
  { x: 29, y: 1 },
  { x: 20, y: -12 },
];
const ROOM = {
  small: {
    finds: [
      { x: -37, y: 179 },
      { x: 37, y: 179 },
    ],
    inFront: false,
    parcels: { x: -39, y: 216 },
    heap: TOWER,
    porterStops: -18,
  },
  medium: {
    finds: [
      { x: -53, y: 182 },
      { x: 54, y: 178 },
    ],
    inFront: false,
    parcels: { x: -42, y: 217 },
    heap: HEAP,
    porterStops: -8,
  },
  largest: {
    finds: [
      { x: -49, y: 217 },
      { x: 48, y: 217 },
    ],
    inFront: true,
    parcels: { x: -14, y: FRONT },
    heap: HEAP,
    porterStops: 20,
  },
};
const FALLS = { every: 450, legendaryHesitates: 250, lift: -0.05, gravity: 0.0007, drift: 0.02, trembleMs: 60 };

export function roomBeside(form: FormId) {
  "worklet";
  const { stage } = config.forms[form];
  return ROOM[stage < 2 ? "small" : stage === 2 ? "medium" : "largest"];
}

interface Area {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export function parcelsToTap(place: PlaceId, form: FormId, count: number): Area {
  const { parcels, heap } = roomBeside(form);
  const { w, h, anchorX, anchorY } = frameOfParcels("parcel/small");
  const xs = heap.slice(0, count).map(({ x }) => parcels.x + x - anchorX);
  const ys = heap.slice(0, count).map(({ y }) => parcels.y + y - anchorY);
  const area = { left: Math.min(...xs), right: Math.max(...xs) + w, top: Math.min(...ys), bottom: Math.max(...ys) + h };
  const cat = catSpot(place, form);
  const body = frameNamed(`cat/${form}/idle/0`);
  const overlap = Math.min(area.right, cat.x - body.anchorX + body.w) - Math.max(area.left, cat.x - body.anchorX);
  return overlap > 0 ? { ...area, top: Math.max(area.top, cat.y) } : area;
}

export function settle(world: World) {
  "worklet";
  world.stacked = world.waiting;
  world.missing = [];
}

const isPorter = ({ cargo }: Walker) => {
  "worklet";
  return cargo !== null;
};

export const isExpected = (world: World, id: FollowerId) => {
  "worklet";
  return id === world.courier && (world.stacked ?? 0) < world.waiting;
};

export function nextErrand(world: World) {
  "worklet";
  world.missing = world.missing.filter((picture) => world.shelf.some((find) => find.picture === picture));
  const porters = world.crew.filter((id) => id !== "human");
  if (world.still || porters.length === 0) {
    settle(world);
    return null;
  }
  if (world.walkers.some(isPorter)) return null;
  const free = porters.filter((id) => world.walkers.every((walker) => walker.id !== id));
  const { finds, porterStops, inFront } = roomBeside(world.form);
  if ((world.stacked ?? 0) < world.waiting) {
    const id = free.find((each) => each === world.courier);
    return id ? { id, cargo: PARCEL, lane: { y: FRONT, from: EDGE, stop: porterStops } } : null;
  }
  const picture = world.missing[0];
  const [id] = free;
  const spot = finds[world.shelf.findIndex((find) => find.picture === picture)];
  if (!picture || !id || !spot) return null;
  return {
    id,
    cargo: picture,
    lane: { y: spot.y + (inFront ? 1 : 0), from: Math.sign(spot.x) * EDGE, stop: spot.x },
  };
}

export function putDown(world: World, cargo: string) {
  "worklet";
  if (cargo === PARCEL) world.stacked = Math.min(world.waiting, (world.stacked ?? 0) + 1);
  else world.missing = world.missing.filter((picture) => picture !== cargo);
}

function fallen({ shelf, resetting, still }: World, index: number, strikesAt: number): Spot {
  "worklet";
  const find = shelf[index];
  if (!find || !resetting || resetting.revealed || still) return { x: 0, y: 0 };
  const before = shelf.filter(
    ({ isLegendary }, other) =>
      (isLegendary ? 1 : 0) < (find.isLegendary ? 1 : 0) || (isLegendary === find.isLegendary && other < index),
  ).length;
  const { every, legendaryHesitates, lift, gravity, drift, trembleMs } = FALLS;
  const since = resetting.time - strikesAt - (before + 1 / 3) * every - (find.isLegendary ? legendaryHesitates : 0);
  if (since < 0) return { x: resetting.time > strikesAt ? Math.floor(resetting.time / trembleMs) % 2 : 0, y: 0 };
  return { x: (index === 0 ? -1 : 1) * drift * since, y: lift * since + gravity * since * since };
}

function drawFinds(world: World, strikesAt: number): Drawn[] {
  "worklet";
  const { finds } = roomBeside(world.form);
  return world.shelf.flatMap(({ picture }, index) => {
    const spot = finds[index];
    if (!spot || world.missing.includes(picture)) return [];
    const way = fallen(world, index, strikesAt);
    return [standing(frameOfParcels(picture), spot.x + way.x, spot.y + way.y)];
  });
}

export function drawBehindHer(world: World, strikesAt: number): Drawn[] {
  "worklet";
  return roomBeside(world.form).inFront ? [] : drawFinds(world, strikesAt);
}

export function drawBeforeHer(world: World, strikesAt: number): Drawn[] {
  "worklet";
  const { inFront, parcels, heap } = roomBeside(world.form);
  const waiting = heap.slice(0, world.stacked ?? 0);
  return [
    ...(inFront ? drawFinds(world, strikesAt) : []),
    ...waiting.map(({ x, y }) => standing(frameOfParcels("parcel/small"), parcels.x + x, parcels.y + y)),
  ];
}

export function drawCargo({ cargo, id, x, y }: Walker, step: number, direction: 1 | -1, height: number): Drawn {
  "worklet";
  if (cargo === PARCEL || cargo === null)
    return standing(frameOfParcels(`follower/${id}/deliver/${step}`), x * direction, y);
  return standing(frameOfParcels(cargo), x * direction, y - height + 3);
}
