import { View } from "react-native";
import { gte, shareOf } from "@/game/big";
import { config } from "@/game/config";
import { formatBig } from "@/game/format";
import { buysAlone } from "@/game/systems";
import { demandCost } from "@/game/view";
import { useT } from "@/i18n/language";
import { lowerFirst } from "@/i18n/lowerFirst";
import { fulfilDemand } from "@/play";
import { useGame } from "@/store/game";
import { AutoTag } from "./AutoTag";
import { PixelBar } from "./PixelBar";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";
import { PriceButton } from "./PriceButton";
import { TONES } from "./tones";

export function DemandCard() {
  const t = useT();
  const fulfilled = useGame((state) => state.life.demands);
  const cost = useGame((state) => formatBig(demandCost(state), t.locale));
  const affordable = useGame((state) => gte(state.life.treats, demandCost(state)));
  const saved = useGame((state) => shareOf(state.life.treats, demandCost(state)));
  const auto = useGame(buysAlone);
  const { list, again } = t.demand;
  const wish = list[fulfilled % list.length] ?? "";
  return (
    <PixelPanel tone={affordable ? "butter" : "paper"} className="flex-row items-center gap-2 px-2.5 pb-2 pt-1">
      <View className="flex-1">
        <View className="flex-row flex-wrap items-center gap-x-2">
          <PixelText className={affordable ? undefined : "text-level"}>{t.demand.title}</PixelText>
          {auto && <AutoTag />}
          <PixelText className={affordable ? undefined : "text-faded"}>
            {t.demand.effect(config.demand.multiplier)}
          </PixelText>
        </View>
        <PixelText>{fulfilled < list.length ? wish : again(lowerFirst(wish))}</PixelText>
        <PixelBar part={saved} tone="mint" height={6} back={TONES.paper.lip} />
      </View>
      <PriceButton
        label={`${t.demand.fulfil}, ${cost}`}
        cost={cost}
        affordable={affordable}
        style={{ minWidth: 96 }}
        onPress={fulfilDemand}
      />
    </PixelPanel>
  );
}
