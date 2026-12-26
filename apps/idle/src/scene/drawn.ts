import type { Frame } from "./atlas";

export interface Drawn {
  frame: Frame;
  left: number;
  top: number;
}

export function standing(frame: Frame, x: number, y: number): Drawn {
  "worklet";
  return { frame, left: Math.round(x - frame.anchorX), top: Math.round(y - frame.anchorY) };
}
