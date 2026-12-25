import { PixelRatio } from "react-native";
import type { Frame } from "@/scene/atlas";

const LARGEST = 2;
const FEWEST_CRISP_PIXELS = 2;

export function fitted({ w, h }: Frame, width: number, height: number, largest = LARGEST) {
  const density = PixelRatio.get();
  const pixels = Math.min(largest, width / w, height / h) * density;
  const points = (pixels < FEWEST_CRISP_PIXELS ? pixels : Math.floor(pixels)) / density;
  return { points: Math.ceil(points * density) / density, size: { width: w * points, height: h * points } };
}
