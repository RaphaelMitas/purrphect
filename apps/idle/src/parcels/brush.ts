import { BlendMode, FilterMode, MipmapMode, type SkCanvas, type SkImage, Skia, type SkPaint } from "react-native-skia";
import type { FormId, Rarity } from "@/game/config";
import type { Frame } from "@/scene/atlas";
import type { Bystander } from "./crew";
import type { Layout, Slot } from "./layout";
import type { Opening } from "./opening";
import type { Timetable } from "./timing";

export interface Brush {
  canvas: SkCanvas;
  paint: SkPaint;
  image: SkImage;
  density: number;
}

export function brushOn(canvas: SkCanvas, image: SkImage, density: number): Brush {
  "worklet";
  const paint = Skia.Paint();
  paint.setAntiAlias(false);
  return { canvas, paint, image, density };
}

export interface Show {
  layout: Layout;
  timetable: Timetable;
  finds: { picture: string; rank: number; rankedUp: boolean; rarity: Rarity }[];
  parcels: number;
  form: FormId;
  crew: Bystander[];
  isCosmic: boolean;
  isFirstEver: boolean;
  still: boolean;
}

export const COLOURS = {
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

export function veiled(brush: Brush, dim: number, draw: () => void) {
  "worklet";
  if (dim > 0) {
    brush.paint.setColorFilter(
      Skia.ColorFilter.MakeBlend(Skia.Color(`rgba(20, 12, 40, ${dim.toFixed(3)})`), BlendMode.SrcATop),
    );
  }
  draw();
  brush.paint.setColorFilter(null);
}

export function shadow(brush: Brush, { x, y, points }: Slot, size: number) {
  "worklet";
  const height = Math.round(4 * size);
  for (let row = -height; row <= height && height > 0; row++) {
    const half = Math.round(32 * size * Math.sqrt(1 - (row / (height + 1)) ** 2));
    block(brush, COLOURS.night, 0.55, [x - half * points, y + row * points, half * 2 * points, points]);
  }
}

export function timeOf({ phase, clock, age }: Opening, { endsAt }: Timetable): number {
  "worklet";
  if (phase === "sealed") return 0;
  if (phase === "opening") return clock;
  return phase === "shown" ? endsAt + age : Number.MAX_SAFE_INTEGER;
}
