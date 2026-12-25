import { config, type FormId } from "@/game/config";

const RED = 0.213;
const GREEN = 0.715;
const BLUE = 0.072;

function hueTurnedBy(degrees: number): number[] {
  const cos = Math.cos((degrees * Math.PI) / 180);
  const sin = Math.sin((degrees * Math.PI) / 180);
  const r = RED * (1 - cos);
  const g = GREEN * (1 - cos);
  const b = BLUE * (1 - cos);
  return [
    [r + cos - RED * sin, g - GREEN * sin, b + (1 - BLUE) * sin, 0, 0],
    [r + 0.143 * sin, g + cos + 0.14 * sin, b - 0.283 * sin, 0, 0],
    [r - (1 - RED) * sin, g + GREEN * sin, b + cos + BLUE * sin, 0, 0],
    [0, 0, 0, 1, 0],
  ].flat();
}

const COSMIC = { cosy: hueTurnedBy(230), wild: hueTurnedBy(150), mystic: hueTurnedBy(-60) };

export const PLAIN_COLOURS = hueTurnedBy(0);

export function cosmicColours(form: FormId): number[] {
  "worklet";
  return COSMIC[config.forms[form].path ?? "cosy"];
}
