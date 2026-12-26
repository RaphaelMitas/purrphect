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

interface AtlasData {
  frames: Record<string, Frame>;
  animations: Record<string, { frames: string[]; ms: number[] }>;
}

export function atlasFrom({ frames, animations }: AtlasData) {
  function frameNamed(name: string): Frame {
    "worklet";
    const found = frames[name];
    if (!found) throw new Error(`The atlas has no frame ${name}`);
    return found;
  }

  function hasFrame(name: string): boolean {
    "worklet";
    return name in frames;
  }

  const clips: Record<string, Clip> = Object.fromEntries(
    Object.entries(animations).map(([name, { frames: names, ms }]) => [
      name,
      { frames: names.map(frameNamed), ms, length: ms.reduce((sum, each) => sum + each, 0) },
    ]),
  );

  function clipNamed(name: string): Clip {
    "worklet";
    const found = clips[name];
    if (!found) throw new Error(`The atlas has no animation ${name}`);
    return found;
  }

  function clipLength(name: string): number {
    "worklet";
    return clipNamed(name).length;
  }

  function startOf(name: string, index: number): number {
    "worklet";
    return clipNamed(name)
      .ms.slice(0, index)
      .reduce((sum, each) => sum + each, 0);
  }

  function frameOnce(name: string, time: number, otherMs?: number[]): Frame {
    "worklet";
    const clip = clipNamed(name);
    let left = time;
    const index = (otherMs ?? clip.ms).findIndex((each) => {
      left -= each;
      return left < 0;
    });
    const found = clip.frames[index < 0 ? clip.frames.length - 1 : index];
    if (!found) throw new Error(`The animation ${name} is empty`);
    return found;
  }

  function frameAt(name: string, time: number): Frame {
    "worklet";
    return frameOnce(name, time % clipNamed(name).length);
  }

  const timesOf = (name: string) => clipNamed(name).ms;

  return { frameNamed, hasFrame, clipLength, startOf, frameOnce, frameAt, timesOf };
}

export const { frameNamed, hasFrame, clipLength, startOf, frameAt } = atlasFrom(data);
