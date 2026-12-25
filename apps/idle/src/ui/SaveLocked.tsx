import { View } from "react-native";
import { useT } from "@/i18n/language";
import { BodyText } from "./BodyText";
import { PixelText } from "./PixelText";

export function SaveLocked({ trouble }: { trouble: "newer" | "unreachable" }) {
  const { title, line } = useT().trouble[trouble];
  return (
    <View className="flex-1 items-center justify-center gap-3 bg-night p-8">
      <PixelText big accessibilityRole="header" className="text-center text-white">
        {title}
      </PixelText>
      <BodyText className="text-center text-white">{line}</BodyText>
    </View>
  );
}
