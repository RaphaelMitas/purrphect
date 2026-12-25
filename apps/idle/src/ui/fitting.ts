import { PixelRatio } from "react-native";
import { frameNamed } from "@/scene/atlas";

const LARGEST = 2;

export function pointsToFit(name: string, width: number, height: number) {
  const { w, h } = frameNamed(name);
  const density = PixelRatio.get();
  return Math.floor(Math.min(LARGEST, width / w, height / h) * density) / density;
}
