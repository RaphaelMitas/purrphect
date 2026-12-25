import { View } from "react-native";
import { config } from "@/game/config";
import { zoomiesMultiplier } from "@/game/view";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { PixelBar } from "./PixelBar";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";
import { TONES } from "./tones";

export function PurrTag() {
  const t = useT();
  const purr = useGame((state) => state.purr / config.zoomies.purrNeeded);
  const secondsLeft = useGame((state) => Math.ceil(state.zoomiesSeconds));
  const multiplier = useGame(zoomiesMultiplier);
  const running = secondsLeft > 0;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={running ? t.zoomies(secondsLeft) : t.purr}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(purr * 100) }}
    >
      <PixelPanel
        tone={running ? "butter" : "pink"}
        style={{ height: 30 }}
        className="flex-row items-center gap-3 px-3 pb-1"
      >
        <PixelText>{running ? `${t.zoomies(secondsLeft)}  ×${multiplier}` : t.purr}</PixelText>
        {!running && (
          <View className="w-20">
            <PixelBar part={purr} tone="butter" height={8} back={TONES.pink.edge} />
          </View>
        )}
      </PixelPanel>
    </View>
  );
}
