import { type Frame, frameAt, frameNamed, hasFrame } from "./atlas";
import { drawBeforeHer, drawBehindHer, drawCargo } from "./belongings";
import { LARGE_LIGHT } from "./light";
import { fallingThings, resetLight, resettingCat, STRIKE_MS } from "./reset";
import { catSpot, sizeOf } from "./scenery";
import { CALM_EVOLUTION_MS, feelsHisHand, HAND_OVER_MS, isPatting, PAT_CLIP, type Walker, type World } from "./world";

export interface Drawn {
  frame: Frame;
  left: number;
  top: number;
}

const POPUP_SETTLES_MS = 120;
const MS_PER_STEP = 40;
const DELIVER_FRAME_MS = 120;
const DELIVER_FRAMES = 4;
const GLOWING_OLD = 2;
const GLOWING_NEW = 8;

function standing(frame: Frame, x: number, y: number): Drawn {
  "worklet";
  return { frame, left: Math.round(x - frame.anchorX), top: Math.round(y - frame.anchorY) };
}

function catFrame(world: World): Frame {
  "worklet";
  const { form, action, actionTime, evolving, ready, still } = world;
  if (world.resetting) return resettingCat(world, world.resetting);
  if (evolving && still) {
    const glow = evolving.time < CALM_EVOLUTION_MS / 2 ? GLOWING_OLD : GLOWING_NEW;
    return frameNamed(`cat/${evolving.to}/evolve/${glow}`);
  }
  if (evolving) return frameAt(`cat/${evolving.to}/evolve`, evolving.time);
  if (action !== "idle") return frameAt(`cat/${form}/${action}`, actionTime);
  if (!ready && feelsHisHand(world)) return frameNamed(`cat/${form}/pet/0`);
  return frameAt(`cat/${form}/${ready ? "ready" : "idle"}`, still ? 0 : actionTime);
}

export function drawCat(world: World): Drawn[] {
  "worklet";
  const { x, y } = catSpot(world.place, world.form);
  return [standing(catFrame(world), x, y)];
}

export function drawLight(world: World): Drawn[] {
  "worklet";
  if (world.still) return [];
  const { x, y } = catSpot(world.place, world.form);
  if (world.evolving) {
    const light = sizeOf(world.evolving.to) === "large" ? LARGE_LIGHT : "fx/evolveSmall";
    return [standing(frameAt(light, world.evolving.time), x, y)];
  }
  if (world.resetting) {
    const light = resetLight(world, world.resetting);
    return light ? [standing(light, x, y)] : [];
  }
  return world.zoomies ? [standing(frameAt("fx/zoomies", world.actionTime), x, y)] : [];
}

function faces(walker: Walker): number {
  "worklet";
  return walker.phase === "out" ? Math.sign(walker.from) : -Math.sign(walker.from);
}

function hasDelivered({ phase, age }: Walker): boolean {
  "worklet";
  return phase === "out" || (phase === "waiting" && age >= HAND_OVER_MS);
}

function walkerFrame(walker: Walker, still: boolean): Frame {
  "worklet";
  if (isPatting(walker)) return still ? frameNamed(`${PAT_CLIP}/2`) : frameAt(PAT_CLIP, walker.age - HAND_OVER_MS);
  const walked = walker.phase === "waiting" ? 0 : Math.abs(walker.x - walker.stop);
  return frameAt(
    `follower/${walker.id}/${hasDelivered(walker) || walker.cargo ? "leave" : "carry"}`,
    walked * MS_PER_STEP,
  );
}

const carriesParcel = (walker: Walker) => {
  "worklet";
  return walker.cargo === "parcel" && !hasDelivered(walker);
};

export const drawBehind = (world: World) => {
  "worklet";
  return drawBehindHer(world, STRIKE_MS);
};

export const drawBefore = (world: World) => {
  "worklet";
  return drawBeforeHer(world, STRIKE_MS);
};

export function drawPorters(world: World, direction: 1 | -1): Drawn[] {
  "worklet";
  return world.walkers
    .filter((walker) => walker.cargo !== null && !hasDelivered(walker) && faces(walker) === direction)
    .map((walker) => {
      const step = Math.floor((Math.abs(walker.x - walker.stop) * MS_PER_STEP) / DELIVER_FRAME_MS) % DELIVER_FRAMES;
      return drawCargo(walker, step, direction, frameNamed(`follower/${walker.id}/leave/${step}`).h);
    });
}

export function drawWalkers(world: World, direction: 1 | -1): Drawn[] {
  "worklet";
  return world.walkers
    .filter((walker) => faces(walker) === direction && !carriesParcel(walker))
    .sort((a, b) => a.y - b.y)
    .map((walker) => standing(walkerFrame(walker, world.still), walker.x * direction, walker.y));
}

function rise(age: number): number {
  "worklet";
  if (age < POPUP_SETTLES_MS) return (age / POPUP_SETTLES_MS) * 9;
  return Math.max(7, 9 - (age - POPUP_SETTLES_MS) / 40);
}

function drawPopup(text: string, x: number, y: number, reach: number): Drawn[] {
  "worklet";
  const glyphs = [...text].filter((char) => hasFrame(`digit/${char}`)).map((char) => frameNamed(`digit/${char}`));
  const width = glyphs.reduce((sum, { w }) => sum + w - 1, 0);
  let left = Math.round(Math.max(-reach, Math.min(reach - width, x - width / 2)));
  return glyphs.map((frame) => {
    const drawn = { frame, left, top: Math.round(y - frame.h) };
    left += frame.w - 1;
    return drawn;
  });
}

export function drawEffects(world: World, reach: number): Drawn[] {
  "worklet";
  const cat = catSpot(world.place, world.form);
  return [
    ...fallingThings(world).map((frame) => standing(frame, cat.x, cat.y)),
    ...world.particles.map(({ sprite, x, y }) => standing(frameNamed(sprite), x, y)),
    ...world.popups.flatMap(({ text, x, y, age }) => drawPopup(text, x, y - (world.still ? 7 : rise(age)), reach)),
  ];
}
