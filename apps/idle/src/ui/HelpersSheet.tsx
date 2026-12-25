import { Text } from "@purrphect/ui/text";
import { View } from "react-native";
import { useNotice } from "@/feel/notices";
import { config } from "@/game/config";
import { useT } from "@/i18n/language";
import { useResetting } from "@/play";
import { useAbsence } from "@/store/game";
import { markSeen, useHelpersAreNew } from "@/store/news";
import { FollowerPortrait } from "./FollowerPortrait";
import { PixelButton } from "./PixelButton";
import { PixelText } from "./PixelText";
import { Sheet } from "./Sheet";

const understood = () => markSeen("helpers");

export function HelpersSheet() {
  const { helpers } = useT();
  const isNew = useHelpersAreNew();
  const resetting = useResetting();
  const notice = useNotice();
  const absence = useAbsence();
  if (!isNew || resetting || notice || absence) return null;
  return (
    <Sheet onClose={understood}>
      <PixelText big accessibilityRole="header">
        {helpers.title}
      </PixelText>
      <Text>{helpers.line(config.autoBuy.shareOfTreats * 100)}</Text>
      <View className="flex-row items-center gap-3">
        <FollowerPortrait id="mouse" />
        <Text className="flex-1 text-sm leading-5 text-faded">{helpers.tagLine}</Text>
      </View>
      <Text>{helpers.ownLine}</Text>
      <PixelButton
        label={helpers.close}
        style={{ height: 48 }}
        className="items-center justify-center pb-1"
        onPress={understood}
      >
        <PixelText>{helpers.close}</PixelText>
      </PixelButton>
    </Sheet>
  );
}
