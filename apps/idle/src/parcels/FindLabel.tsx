import { View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { useT } from "@/i18n/language";
import { BodyText } from "@/ui/BodyText";
import { PixelText } from "@/ui/PixelText";
import { TONES } from "@/ui/tones";
import { between } from "./easing";
import type { Opening } from "./opening";
import type { OpenedFind, Rarity } from "./parcel";
import { type CardTimes, COUNT_AFTER_LABEL_MS, COUNT_MS } from "./timing";

export interface Words {
  name: string;
  line: string;
}

const RARITY_COLOURS: Record<Rarity, string> = {
  common: "#F5D9AC",
  rare: "#9BEBBE",
  epic: "#CDBBFF",
  legendary: "#FFD36B",
};
const NEWEST = "#FFFBE0";
const SMALLEST_STEP = 5;
const APPEARS_MS = 160;

function timeOf({ phase, clock }: Opening): number {
  "worklet";
  if (phase === "sealed") return 0;
  return phase === "opening" ? clock : Number.MAX_SAFE_INTEGER;
}

function Tag({ text, tone }: { text: string; tone: "mint" | "butter" }) {
  return (
    <View className="px-2 py-0.5" style={{ backgroundColor: TONES[tone].fill }}>
      <PixelText>{text}</PixelText>
    </View>
  );
}

function Copies({
  copies,
  needed,
  opening,
  countsAt,
}: {
  copies: number;
  needed: number;
  opening: SharedValue<Opening>;
  countsAt: number;
}) {
  const t = useT();
  const newest = useAnimatedStyle(() => {
    const counted = between(timeOf(opening.value), countsAt, COUNT_MS);
    return { width: `${(counted / needed) * 100}%`, minWidth: counted * SMALLEST_STEP, opacity: counted > 0 ? 1 : 0 };
  });
  return (
    <View className="w-full items-center gap-1">
      <PixelText className="text-glow">{t.parcels.copies(copies, needed)}</PixelText>
      <View
        className="h-3 w-4/5 flex-row border-2"
        style={{ backgroundColor: TONES.plum.lip, borderColor: TONES.plum.light }}
      >
        <View style={{ width: `${((copies - 1) / needed) * 100}%`, backgroundColor: TONES.butter.lip }} />
        <Animated.View style={[{ backgroundColor: NEWEST }, newest]} />
      </View>
    </View>
  );
}

export function FindLabel({
  find,
  words,
  times,
  opening,
  isHero,
  isBrief,
  isCramped,
  frame,
  onHeight,
}: {
  find: OpenedFind;
  words: Words;
  times: CardTimes;
  opening: SharedValue<Opening>;
  isHero: boolean;
  isBrief: boolean;
  isCramped: boolean;
  frame: { left: number; top: number; width: number };
  onHeight: (height: number) => void;
}) {
  const t = useT();
  const { rarity, isNew, rankedUp, rank, copies, copiesForNextRank } = find;
  const { labelAt } = times;
  const appears = useAnimatedStyle(() => {
    const { phase, clock } = opening.value;
    const seen = between(timeOf(opening.value), labelAt, APPEARS_MS);
    const gone = phase === "boxing" || phase === "done" ? between(clock, 0, 120) : 0;
    return { opacity: seen * (1 - gone), transform: [{ translateY: (1 - seen) * 8 }] };
  });
  return (
    <Animated.View
      className="absolute items-center gap-1"
      style={[frame, appears]}
      onLayout={({ nativeEvent }) => onHeight(nativeEvent.layout.height)}
    >
      {isHero && !isBrief && !isCramped && (
        <PixelText style={{ color: RARITY_COLOURS[rarity] }}>{t.parcels.rarities[rarity]}</PixelText>
      )}
      {!(isBrief && isCramped) && <PixelText className="text-center text-white">{words.name}</PixelText>}
      {isHero && !isBrief && !isCramped && (
        <BodyText className="text-center text-sm leading-5 text-white">{words.line}</BodyText>
      )}
      {isNew && <Tag text={t.parcels.isNew} tone="mint" />}
      {!isNew && rankedUp && <Tag text={t.parcels.rank(rank)} tone="butter" />}
      {!isNew && !rankedUp && copiesForNextRank !== null && (
        <Copies
          copies={copies}
          needed={copiesForNextRank}
          opening={opening}
          countsAt={labelAt + COUNT_AFTER_LABEL_MS}
        />
      )}
      {!isNew && !rankedUp && copiesForNextRank === null && (
        <PixelText className="text-glow">{t.parcels.complete}</PixelText>
      )}
    </Animated.View>
  );
}
