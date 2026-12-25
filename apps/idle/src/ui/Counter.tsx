import { View } from "react-native";
import { formatBig } from "@/game/format";
import { currentIncome } from "@/game/view";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { Picture } from "./Picture";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";
import { PurrMeter } from "./PurrMeter";

export function Counter({ insetTop }: { insetTop: number }) {
  const t = useT();
  const treats = useGame((state) => formatBig(state.life.treats, t.locale));
  const perSecond = useGame((state) => formatBig(currentIncome(state), t.locale));
  const zoomies = useGame((state) => state.life.zoomiesSeconds > 0);
  return (
    <PixelPanel tone="plum" className="pb-2 pt-1.5" style={{ marginHorizontal: -2, paddingTop: insetTop }}>
      <View className="mx-auto w-full max-w-xl px-4 flex-row flex-wrap items-center justify-between gap-x-4">
        <View
          accessible
          accessibilityRole="text"
          accessibilityLabel={t.treats(treats)}
          testID="treats"
          className="flex-row items-center gap-2"
        >
          <Picture name="icon/treat" />
          <PixelText big className="text-white">
            {treats}
          </PixelText>
        </View>
        <View>
          <PixelText className={zoomies ? "text-zoomies" : "text-white"}>{t.perSecond(perSecond)}</PixelText>
          <PurrMeter />
        </View>
      </View>
    </PixelPanel>
  );
}
