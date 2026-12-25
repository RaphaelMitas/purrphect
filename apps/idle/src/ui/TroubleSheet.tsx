import { Text } from "@purrphect/ui/text";
import { View } from "react-native";
import { useT } from "@/i18n/language";
import { session, useTrouble } from "@/store/game";
import { PixelButton } from "./PixelButton";
import { PixelText } from "./PixelText";
import { Sheet } from "./Sheet";

export function TroubleSheet() {
  const t = useT();
  const trouble = useTrouble();
  if (trouble !== "damaged") return null;
  return (
    <Sheet onClose={session.acceptFreshStart}>
      <PixelText big accessibilityRole="header">
        {t.trouble.damagedTitle}
      </PixelText>
      <Text>{t.trouble.damagedLine}</Text>
      <PixelButton
        label={t.trouble.startAgain}
        style={{ height: 48 }}
        className="items-center justify-center pb-1"
        onPress={session.acceptFreshStart}
      >
        <PixelText>{t.trouble.startAgain}</PixelText>
      </PixelButton>
    </Sheet>
  );
}

export function UpdateNeeded() {
  const t = useT();
  return (
    <View className="flex-1 items-center justify-center gap-3 bg-page p-8">
      <PixelText big accessibilityRole="header" className="text-center">
        {t.trouble.newerTitle}
      </PixelText>
      <Text className="text-center">{t.trouble.newerLine}</Text>
    </View>
  );
}
