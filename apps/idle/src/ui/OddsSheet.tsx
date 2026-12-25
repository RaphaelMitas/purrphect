import { View } from "react-native";
import { config, type Rarity, rarities } from "@/game/config";
import { formatPercent } from "@/game/format";
import { guarantees } from "@/game/parcels";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { BodyText } from "./BodyText";
import { PixelText } from "./PixelText";
import { RARITY_TONES } from "./rarities";
import { Sheet } from "./Sheet";
import { TextButton } from "./TextButton";

const { everySeconds, mostWaiting, rareChance, lastFind, guaranteedWithin } = config.parcels;
const USUAL = { common: 1 - rareChance, rare: rareChance, epic: 0, legendary: 0 };
const LAST = { common: 0, rare: 1 - lastFind.epic - lastFind.legendary, ...lastFind };

function Chances({ title, chances }: { title: string; chances: Record<Rarity, number> }) {
  const t = useT();
  return (
    <View className="gap-1">
      <PixelText className="text-level">{title}</PixelText>
      {rarities
        .filter((rarity) => chances[rarity] > 0)
        .map((rarity) => (
          <View
            key={rarity}
            accessible
            className="flex-row justify-between px-2 py-0.5"
            style={{ backgroundColor: RARITY_TONES[rarity].fill }}
          >
            <PixelText>{t.parcels.rarities[rarity]}</PixelText>
            <PixelText>{t.odds.chance(formatPercent(chances[rarity], t.locale))}</PixelText>
          </View>
        ))}
    </View>
  );
}

export function OddsSheet({ onClose }: { onClose: () => void }) {
  const t = useT();
  const untilEpic = useGame((state) => guarantees(state).untilEpic);
  const untilLegendary = useGame((state) => guarantees(state).untilLegendary);
  return (
    <Sheet
      title={t.odds.title}
      closesOutside
      onClose={onClose}
      actions={<TextButton text={t.odds.close} onPress={onClose} />}
    >
      <BodyText>{t.odds.line(everySeconds / 3600, mostWaiting)}</BodyText>
      <Chances title={t.odds.usual} chances={USUAL} />
      <Chances title={t.odds.last} chances={LAST} />
      <BodyText>{t.odds.promise(guaranteedWithin.epic, guaranteedWithin.legendary)}</BodyText>
      {untilEpic !== null && <BodyText className="font-nunito-bold">{t.parcels.untilEpic(untilEpic)}</BodyText>}
      {untilLegendary !== null && (
        <BodyText className="font-nunito-bold">{t.parcels.untilLegendary(untilLegendary)}</BodyText>
      )}
      <BodyText className="text-sm leading-5 text-faded">{t.odds.fair}</BodyText>
    </Sheet>
  );
}
