import { View, type ViewStyle } from "react-native";
import { useT } from "@/i18n/language";
import { PixelText } from "./PixelText";
import { TONES } from "./tones";

export function AutoTag({ style }: { style?: ViewStyle }) {
  const { helpers } = useT();
  return (
    <View className="px-1" style={[{ backgroundColor: TONES.mint.fill }, style]}>
      <PixelText allowFontScaling={false} style={{ fontSize: 14, lineHeight: 14 }}>
        {helpers.tag}
      </PixelText>
    </View>
  );
}
