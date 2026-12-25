import { View } from "react-native";
import { config } from "@/game/config";
import { useT } from "@/i18n/language";
import { markSeen } from "@/store/news";
import { BodyText } from "./BodyText";
import { FollowerPortrait } from "./FollowerPortrait";
import { Sheet } from "./Sheet";
import { TextButton } from "./TextButton";
import { useAfterOpening } from "./useAfterOpening";

export function HelpersSheet() {
  const { helpers } = useT();
  const understood = useAfterOpening()(() => markSeen("helpers"));
  return (
    <Sheet
      title={helpers.title}
      onClose={understood}
      actions={<TextButton text={helpers.close} onPress={understood} />}
    >
      <BodyText>{helpers.line(config.autoBuy.shareOfTreats * 100)}</BodyText>
      <View className="flex-row items-center gap-3 pl-1 pt-1">
        <FollowerPortrait id="mouse" />
        <BodyText className="flex-1 text-sm leading-5 text-faded">{helpers.tagLine}</BodyText>
      </View>
      <BodyText>{helpers.ownLine}</BodyText>
    </Sheet>
  );
}
