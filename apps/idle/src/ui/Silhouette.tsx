import { PixelRatio, View } from "react-native";
import type { FormId } from "@/game/config";
import { frameNamed } from "@/scene/atlas";
import { Picture } from "./Picture";
import { PixelText } from "./PixelText";
import { TONES } from "./tones";

const RIM = [
  { left: 0, top: 2 },
  { left: 4, top: 2 },
  { left: 2, top: 0 },
];

export function Silhouette({ form, width, height }: { form: FormId; width: number; height: number }) {
  const name = `cat/${form}/silhouette`;
  const { w, h } = frameNamed(name);
  const density = PixelRatio.get();
  const points = Math.floor(Math.min(2, width / w, height / h) * density) / density;
  return (
    <View className="items-center justify-end" style={{ width, height }}>
      <View style={{ paddingHorizontal: 2, paddingTop: 2 }}>
        {RIM.map((offset) => (
          <Picture
            key={`${offset.left} ${offset.top}`}
            name={name}
            points={points}
            color={TONES.plum.light}
            style={[{ position: "absolute" }, offset]}
          />
        ))}
        <Picture name={name} points={points} color={TONES.plum.edge} />
        <PixelText allowFontScaling={false} className="absolute bottom-1 self-center text-glow">
          ?
        </PixelText>
      </View>
    </View>
  );
}
