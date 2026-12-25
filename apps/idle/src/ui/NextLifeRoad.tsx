import { View } from "react-native";
import { nextLifeTreats } from "@/game/view";
import { useT } from "@/i18n/language";
import { Picture } from "./Picture";
import { PixelBar } from "./PixelBar";
import { PixelButton } from "./PixelButton";
import { PixelText } from "./PixelText";
import { TONES } from "./tones";
import { useLifeGoal, useWaits } from "./waits";

export function NextLifeRoad({ onOpen }: { onOpen: () => void }) {
  const { nextLife, evolution } = useT();
  const [wait] = useWaits(useLifeGoal(nextLifeTreats, nextLife.needs));
  const line = wait?.text ?? evolution.ready;
  return (
    <PixelButton
      label={`${nextLife.title}, ${line}`}
      tone="plum"
      className="min-h-[66px] flex-row items-center gap-3 px-3 pb-2 pt-1"
      onPress={onOpen}
    >
      <Picture name="icon/nextLife" />
      <View className="flex-1 gap-0.5">
        <PixelText className="text-white">{nextLife.title}</PixelText>
        <PixelText className="text-glow">{line}</PixelText>
        {wait && <PixelBar part={wait.part} tone="butter" height={8} back={TONES.plum.lip} />}
      </View>
      <PixelText big className="text-white">
        ›
      </PixelText>
    </PixelButton>
  );
}
