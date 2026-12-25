import type { FormId } from "@/game/config";
import { sizeOf, VIEW } from "./scenery";

export interface Camera {
  scale: number;
  x: number;
  y: number;
}

const DESIGN = { width: 390, height: 458 };

export function cameraFor(form: FormId, width: number, height: number, density: number): Camera {
  "worklet";
  const fit = Math.min(width / DESIGN.width, height / DESIGN.height);
  const covering = Math.max(Math.ceil((width * density) / VIEW.width), Math.ceil((height * density) / VIEW.bottom));
  const pixels = Math.max(1, covering, Math.round(VIEW.camera[sizeOf(form)] * density * fit));
  return {
    scale: pixels / density,
    x: Math.round((width * density) / 2) / density,
    y: Math.round(height * density - VIEW.bottom * pixels) / density,
  };
}
