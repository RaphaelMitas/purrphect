import { FilterMode, MipmapMode, type SkCanvas, type SkImage, Skia, type SkPaint } from "react-native-skia";
import type { Frame } from "@/scene/atlas";
import type { Layout, Slot } from "./layout";
import type { Opening } from "./opening";
import type { Rarity } from "./parcel";
import type { Timetable } from "./timing";

export interface Brush {
  canvas: SkCanvas;
  paint: SkPaint;
  image: SkImage;
  density: number;
}

export interface Show {
  layout: Layout;
  timetable: Timetable;
  finds: { picture: string; rank: number; rankedUp: boolean; rarity: Rarity }[];
  parcels: number;
  form: string;
  isFirstEver: boolean;
  still: boolean;
}

export const COLOURS = {
  floor: Skia.Color("#2B1A4D"),
  night: Skia.Color("#140C28"),
  paper: Skia.Color("#E3B583"),
  darkPaper: Skia.Color("#A0654F"),
  tape: Skia.Color("#5FCFAE"),
  guide: Skia.Color("#FFFBE0"),
};

export function put(
  { canvas, paint, image, density }: Brush,
  frame: Frame,
  { x, y, points }: Slot,
  { sx = 1, sy = 1, alpha = 1 }: { sx?: number; sy?: number; alpha?: number } = {},
) {
  "worklet";
  if (alpha <= 0 || sx <= 0) return;
  const snap = (value: number) => {
    "worklet";
    return Math.round(value * density) / density;
  };
  paint.setAlphaf(alpha);
  canvas.drawImageRectOptions(
    image,
    Skia.XYWHRect(frame.x, frame.y, frame.w, frame.h),
    Skia.XYWHRect(
      snap(x - frame.anchorX * points * sx),
      snap(y - frame.anchorY * points * sy),
      Math.max(1 / density, snap(frame.w * points * sx)),
      snap(frame.h * points * sy),
    ),
    FilterMode.Nearest,
    MipmapMode.None,
    paint,
  );
}

export function block(
  { canvas, paint }: Brush,
  colour: Float32Array,
  alpha: number,
  rect: [number, number, number, number],
) {
  "worklet";
  paint.setColor(colour);
  paint.setAlphaf(alpha);
  canvas.drawRect(Skia.XYWHRect(...rect), paint);
}

export function floor(brush: Brush, { x, y, points }: Slot, shadow: number, alpha: number) {
  "worklet";
  for (const [rx, ry, colour] of [
    [62, 15, COLOURS.floor],
    [30 * shadow, 4 * shadow, COLOURS.night],
  ] as const) {
    if (ry < 1) continue;
    for (let row = -Math.floor(ry); row <= ry; row++) {
      const half = Math.round(rx * Math.sqrt(1 - (row / ry) ** 2));
      block(brush, colour, alpha, [x - half * points, y + row * points, half * 2 * points, points]);
    }
  }
}

export function timeOf({ phase, clock, age }: Opening, { endsAt }: Timetable): number {
  "worklet";
  if (phase === "sealed") return 0;
  if (phase === "opening") return clock;
  return phase === "shown" ? endsAt + age : Number.MAX_SAFE_INTEGER;
}
