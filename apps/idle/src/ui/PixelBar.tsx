import { View } from "react-native";
import { TONES } from "./tones";

export function PixelBar({
  part,
  tone,
  height,
  back,
}: {
  part: number;
  tone: "mint" | "butter";
  height: number;
  back: string;
}) {
  const { fill, light } = TONES[tone];
  const width = `${Math.min(1, Math.max(0, part)) * 100}%` as const;
  return (
    <View style={{ height, backgroundColor: back }}>
      <View style={{ width, height, backgroundColor: fill }}>
        <View style={{ height: 2, backgroundColor: light }} />
      </View>
    </View>
  );
}
