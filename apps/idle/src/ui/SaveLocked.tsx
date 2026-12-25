import { Text } from "@purrphect/ui/text";
import { View } from "react-native";
import { useT } from "@/i18n/language";
import { PixelText } from "./PixelText";

export function SaveLocked({ trouble }: { trouble: "newer" | "unreachable" }) {
  const { title, line } = useT().trouble[trouble];
  return (
    <View className="flex-1 items-center justify-center gap-3 bg-page p-8">
      <PixelText big accessibilityRole="header" className="text-center">
        {title}
      </PixelText>
      <Text className="text-center">{line}</Text>
    </View>
  );
}
