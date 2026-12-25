import { PixelRatio } from "react-native";
import { frameNamed } from "@/scene/atlas";

const LARGEST = 2;
const FEWEST_CRISP_PIXELS = 2;

export function fitted(name: string, width: number, height: number) {
  const { w, h } = frameNamed(name);
  const density = PixelRatio.get();
  const pixels = Math.min(LARGEST, width / w, height / h) * density;
  const points = (pixels < FEWEST_CRISP_PIXELS ? pixels : Math.floor(pixels)) / density;
  return { points: Math.ceil(points * density) / density, size: { width: w * points, height: h * points } };
}
