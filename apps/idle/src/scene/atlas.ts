import data from "../../assets/sprites/atlas.json";

export interface Frame {
  x: number;
  y: number;
  w: number;
  h: number;
  anchorX: number;
  anchorY: number;
}

interface Clip {
  frames: Frame[];
  ms: number[];
  length: number;
}

const FRAMES: Record<string, Frame> = data.frames;
const ANIMATIONS: Record<string, { frames: string[]; ms: number[] }> = data.animations;

export function frameNamed(name: string): Frame {
  "worklet";
  const found = FRAMES[name];
  if (!found) throw new Error(`The atlas has no frame ${name}`);
  return found;
}

export function hasFrame(name: string): boolean {
  "worklet";
  return name in FRAMES;
}

const CLIPS: Record<string, Clip> = Object.fromEntries(
  Object.entries(ANIMATIONS).map(([name, { frames, ms }]) => [
    name,
    { frames: frames.map(frameNamed), ms, length: ms.reduce((sum, each) => sum + each, 0) },
  ]),
);

function clipNamed(name: string): Clip {
  "worklet";
  const found = CLIPS[name];
  if (!found) throw new Error(`The atlas has no animation ${name}`);
  return found;
}

export function clipLength(name: string): number {
  "worklet";
  return clipNamed(name).length;
}

export function startOf(name: string, index: number): number {
  "worklet";
  return clipNamed(name)
    .ms.slice(0, index)
    .reduce((sum, each) => sum + each, 0);
}

export function frameAt(name: string, time: number): Frame {
  "worklet";
  const { frames, ms, length } = clipNamed(name);
  let left = time % length;
  const index = ms.findIndex((each) => {
    left -= each;
    return left < 0;
  });
  const found = frames[index] ?? frames[0];
  if (!found) throw new Error(`The animation ${name} is empty`);
  return found;
}
