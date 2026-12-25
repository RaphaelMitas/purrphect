import { View } from "react-native";
import { useNotice } from "@/feel/notices";
import { config } from "@/game/config";
import { useT } from "@/i18n/language";
import { useResetting } from "@/play";
import { useAbsence } from "@/store/game";
import { markSeen, useHelpersAreNew } from "@/store/news";
import { BodyText } from "./BodyText";
import { FollowerPortrait } from "./FollowerPortrait";
import { PixelText } from "./PixelText";
import { Sheet } from "./Sheet";
import { TextButton } from "./TextButton";
import { useAfterOpening } from "./useAfterOpening";

const understood = () => markSeen("helpers");

export function HelpersSheet() {
  const isNew = useHelpersAreNew();
  const resetting = useResetting();
  const notice = useNotice();
  const absence = useAbsence();
  return isNew && !resetting && !notice && !absence ? <Explanation /> : null;
}

function Explanation() {
  const { helpers } = useT();
  const afterOpening = useAfterOpening();
  return (
    <Sheet onClose={understood}>
      <PixelText big accessibilityRole="header">
        {helpers.title}
      </PixelText>
      <BodyText>{helpers.line(config.autoBuy.shareOfTreats * 100)}</BodyText>
      <View className="flex-row items-center gap-3">
        <FollowerPortrait id="mouse" />
        <BodyText className="flex-1 text-sm leading-5 text-faded">{helpers.tagLine}</BodyText>
      </View>
      <BodyText>{helpers.ownLine}</BodyText>
      <TextButton text={helpers.close} onPress={afterOpening(understood)} />
    </Sheet>
  );
}
