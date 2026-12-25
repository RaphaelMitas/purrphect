import { View } from "react-native";
import { TONES, type Tone, type ToneName } from "./tones";

export function PixelBar({ part, tone, height, back }: { part: number; tone: ToneName; height: number; back: string }) {
  const { fill, light }: Tone = TONES[tone];
  const width = `${Math.min(1, Math.max(0, part)) * 100}%` as const;
  return (
    <View style={{ height, backgroundColor: back }}>
      <View style={{ width, height, backgroundColor: fill }}>
        <View style={{ height: 2, backgroundColor: light }} />
      </View>
    </View>
  );
}
