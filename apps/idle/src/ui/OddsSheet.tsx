import { View } from "react-native";
import { config, type Rarity, rarities } from "@/game/config";
import { formatPercent } from "@/game/format";
import { firstParcelWaits, guarantees, nextChances } from "@/game/parcels";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { BodyText } from "./BodyText";
import { PixelText } from "./PixelText";
import { RARITY_TONES } from "./rarities";
import { Sheet } from "./Sheet";
import { TextButton } from "./TextButton";

const { everySeconds, mostWaiting, guaranteedWithin } = config.parcels;

function Chance({ of, rarity }: { of: "usual" | "last"; rarity: Rarity }) {
  const t = useT();
  const chance = useGame((state) => nextChances(state)?.[of][rarity] ?? 0);
  if (chance === 0) return null;
  return (
    <View
      accessible
      className="flex-row justify-between px-2 py-0.5"
      style={{ backgroundColor: RARITY_TONES[rarity].fill }}
    >
      <PixelText>{t.parcels.rarities[rarity]}</PixelText>
      <PixelText>{t.odds.chance(formatPercent(chance, t.locale))}</PixelText>
    </View>
  );
}

function Chances({ of }: { of: "usual" | "last" }) {
  const t = useT();
  return (
    <View className="gap-1">
      <PixelText className="text-level">{t.odds[of]}</PixelText>
      {rarities.map((rarity) => (
        <Chance key={rarity} of={of} rarity={rarity} />
      ))}
    </View>
  );
}

function Promises() {
  const t = useT();
  const untilEpic = useGame((state) => guarantees(state).untilEpic);
  const untilLegendary = useGame((state) => guarantees(state).untilLegendary);
  return (
    <>
      {untilEpic !== null && (
        <View>
          <BodyText>{t.odds.epicPromise(guaranteedWithin.epic)}</BodyText>
          <BodyText className="font-nunito-bold">{t.parcels.untilEpic(untilEpic)}</BodyText>
        </View>
      )}
      {untilLegendary !== null && (
        <View>
          <BodyText>{t.odds.legendaryPromise(guaranteedWithin.legendary)}</BodyText>
          <BodyText className="font-nunito-bold">{t.parcels.untilLegendary(untilLegendary)}</BodyText>
        </View>
      )}
    </>
  );
}

function Contents() {
  const t = useT();
  const isFirst = useGame(firstParcelWaits);
  const isComplete = useGame((state) => nextChances(state) === null);
  if (isComplete) return <BodyText>{t.odds.complete}</BodyText>;
  return (
    <>
      <BodyText>{t.odds.line(everySeconds / 3600, mostWaiting)}</BodyText>
      {isFirst ? (
        <BodyText className="font-nunito-bold">{t.odds.first}</BodyText>
      ) : (
        <>
          <Chances of="usual" />
          <Chances of="last" />
          <Promises />
        </>
      )}
      <BodyText className="text-sm leading-5 text-faded">{t.odds.fair}</BodyText>
    </>
  );
}

export function OddsSheet({ onClose }: { onClose: () => void }) {
  const t = useT();
  return (
    <Sheet
      title={t.parcels.howTheyWork}
      closesOutside
      onClose={onClose}
      actions={<TextButton text={t.odds.close} onPress={onClose} />}
    >
      <Contents />
    </Sheet>
  );
}
