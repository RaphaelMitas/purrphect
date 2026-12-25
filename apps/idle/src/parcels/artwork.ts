import { use } from "react";
import { loadData, Skia } from "react-native-skia";
import type { FormId } from "@/game/config";
import type { Frame } from "@/scene/atlas";
import data from "../../assets/parcels/atlas.json";
import source from "../../assets/parcels/atlas.png";

interface Clip {
  frames: string[];
  ms: number[];
}

const FRAMES: Record<string, Frame> = data.frames;
const CLIPS: Record<string, Clip> = data.animations;

async function load() {
  const image = await loadData(source, (bytes) => Skia.Image.MakeImageFromEncoded(bytes));
  if (!image) throw new Error("The pictures of the finds could not be decoded");
  return image;
}

const loading = load();

export const useParcelArtwork = () => use(loading);

export function frameNamed(name: string): Frame {
  "worklet";
  const frame = FRAMES[name];
  if (!frame) throw new Error(`The parcels have no picture ${name}`);
  return frame;
}

function clipNamed(name: string): Clip {
  "worklet";
  const clip = CLIPS[name];
  if (!clip) throw new Error(`The parcels have no animation ${name}`);
  return clip;
}

function indexAt(ms: number[], time: number): number {
  "worklet";
  let left = time;
  const index = ms.findIndex((each) => {
    left -= each;
    return left < 0;
  });
  return index < 0 ? ms.length - 1 : index;
}

export function clipFrame(name: string, time: number, otherMs?: number[]): Frame {
  "worklet";
  const { frames, ms } = clipNamed(name);
  return frameNamed(frames[indexAt(otherMs ?? ms, time)] ?? "");
}

export function loopFrame(name: string, time: number): Frame {
  "worklet";
  const { ms } = clipNamed(name);
  return clipFrame(name, time % ms.reduce((sum, each) => sum + each, 0));
}

export const clipLength = (name: string) => clipNamed(name).ms.reduce((sum, each) => sum + each, 0);

export const climbMs = (form: FormId) => clipNamed(`cat/${form}/climb`).ms;

export function findPicture(id: string, rank: number) {
  const ranked = `find/${id}/${Math.max(1, rank)}`;
  return ranked in FRAMES ? ranked : `find/${id}`;
}
