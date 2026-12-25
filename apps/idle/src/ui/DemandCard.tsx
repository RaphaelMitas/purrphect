import { Text } from "@purrphect/ui/text";
import { gte } from "@/game/big";
import { config } from "@/game/config";
import { formatBig } from "@/game/format";
import { demandCost } from "@/game/view";
import { useT } from "@/i18n/language";
import { fulfilDemand } from "@/play";
import { useGame } from "@/store/game";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";
import { PriceButton } from "./PriceButton";

export function DemandCard() {
  const t = useT();
  const fulfilled = useGame((state) => state.demands);
  const cost = useGame((state) => formatBig(demandCost(state), t.locale));
  const affordable = useGame((state) => gte(state.treats, demandCost(state)));
  const { list, again } = t.demand;
  const wish = list[fulfilled % list.length] ?? "";
  return (
    <PixelPanel className="gap-2 p-4 pb-5">
      <PixelText className="text-level">{t.demand.title}</PixelText>
      <PixelText big>
        {fulfilled < list.length ? wish : again(`${wish.charAt(0).toLowerCase()}${wish.slice(1)}`)}
      </PixelText>
      <Text className="text-faded">
        {t.demand.effect(config.demand.multiplier)} {t.demand.fulfilled(String(fulfilled))}
      </Text>
      <PriceButton
        label={`${t.demand.fulfil}, ${cost}`}
        cost={cost}
        verb={t.demand.fulfil}
        affordable={affordable}
        onPress={fulfilDemand}
      />
    </PixelPanel>
  );
}
