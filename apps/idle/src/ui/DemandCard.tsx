import { View } from "react-native";
import { gte } from "@/game/big";
import { formatBig } from "@/game/format";
import { buysAlone } from "@/game/systems";
import { demandCost } from "@/game/view";
import { useT } from "@/i18n/language";
import { fulfilDemand } from "@/play";
import { useGame } from "@/store/game";
import { AutoTag } from "./AutoTag";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";
import { PriceButton } from "./PriceButton";

export function DemandCard() {
  const t = useT();
  const fulfilled = useGame((state) => state.demands);
  const cost = useGame((state) => formatBig(demandCost(state), t.locale));
  const affordable = useGame((state) => gte(state.treats, demandCost(state)));
  const auto = useGame(buysAlone);
  const { list, again } = t.demand;
  const wish = list[fulfilled % list.length] ?? "";
  return (
    <PixelPanel className="flex-none flex-row items-center gap-2 px-2.5 pb-2.5 pt-1.5">
      <View className="flex-1">
        <View className="flex-row items-center gap-2">
          <PixelText className="text-level">{t.demand.title}</PixelText>
          {auto && <AutoTag />}
        </View>
        <PixelText>{fulfilled < list.length ? wish : again(wish)}</PixelText>
        <PixelText className="text-faded">{t.demand.effect}</PixelText>
      </View>
      <PriceButton
        label={`${t.demand.fulfil}, ${cost}`}
        cost={cost}
        affordable={affordable}
        style={{ width: 108 }}
        onPress={fulfilDemand}
      />
    </PixelPanel>
  );
}
