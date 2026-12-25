import { View } from "react-native";
import { config } from "@/game/config";
import { zoomiesLength, zoomiesMultiplier } from "@/game/view";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { PixelBar } from "./PixelBar";
import { PixelText } from "./PixelText";
import { TONES } from "./tones";

export function PurrMeter() {
  const t = useT();
  const purr = useGame((state) => state.life.purr / config.zoomies.purrNeeded);
  const secondsLeft = useGame((state) => Math.ceil(state.life.zoomiesSeconds));
  const timeLeft = useGame((state) => state.life.zoomiesSeconds / zoomiesLength(state));
  const multiplier = useGame(zoomiesMultiplier);
  const running = secondsLeft > 0;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={running ? t.zoomies(secondsLeft) : t.purr}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(purr * 100) }}
      className="flex-row items-center gap-2"
    >
      <PixelText className={running ? "text-zoomies" : "text-white"}>
        {running ? `${t.zoomies(secondsLeft)}  ×${multiplier}` : t.purr}
      </PixelText>
      <View className={running ? "w-12" : "w-24"}>
        <PixelBar
          part={running ? timeLeft : purr}
          tone={running ? "butter" : "pink"}
          height={8}
          back={TONES.plum.lip}
        />
      </View>
    </View>
  );
}
