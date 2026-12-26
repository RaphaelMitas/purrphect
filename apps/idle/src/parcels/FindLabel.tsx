import { cn } from "@purrphect/ui/lib/utils";
import { View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import type { Rarity } from "@/game/config";
import type { OpenedFind } from "@/game/parcels";
import { useT } from "@/i18n/language";
import { BodyText } from "@/ui/BodyText";
import { PixelText } from "@/ui/PixelText";
import { TONES } from "@/ui/tones";
import { between } from "./easing";
import type { Opening } from "./opening";
import { type CardTimes, COUNT_AFTER_LABEL_MS, COUNT_MS, forwardAt } from "./timing";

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
const BAR_EDGE = 2;
const NARROWEST_PLATE = 200;
const PLATE_SIDES = 36;

export const bodySize = (scale: number) => ({ fontSize: 14 * scale, lineHeight: 20 * scale });
const APPEARS_MS = 160;

function timeOf({ phase, clock }: Opening): number {
  "worklet";
  if (phase === "sealed") return 0;
  return phase === "opening" ? clock : Number.MAX_SAFE_INTEGER;
}

function Tag({ text, tone, scale }: { text: string; tone: "mint" | "butter"; scale: number }) {
  return (
    <View className="px-2 py-0.5" style={{ backgroundColor: TONES[tone].fill }}>
      <PixelText scale={scale}>{text}</PixelText>
    </View>
  );
}

function Copies({
  copies,
  needed,
  opening,
  countsAt,
  scale,
  width,
}: {
  copies: number;
  needed: number;
  opening: SharedValue<Opening>;
  countsAt: number;
  scale: number;
  width: number;
}) {
  const t = useT();
  const inner = width - 2 * BAR_EDGE;
  const newest = useAnimatedStyle(() => {
    const counted = between(timeOf(opening.value), countsAt, COUNT_MS);
    return { width: (counted / needed) * inner, minWidth: counted * SMALLEST_STEP, opacity: counted > 0 ? 1 : 0 };
  });
  return (
    <View className="w-full items-center gap-1">
      <PixelText scale={scale} className="text-glow">
        {t.parcels.copies(copies, needed)}
      </PixelText>
      <View
        className="h-3 flex-row"
        style={{ width, borderWidth: BAR_EDGE, backgroundColor: TONES.plum.lip, borderColor: TONES.plum.light }}
      >
        <View style={{ width: ((copies - 1) / needed) * inner, backgroundColor: TONES.butter.lip }} />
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
  others,
  isHero,
  isBrief,
  isCramped,
  scale,
  frame,
  onHeight,
}: {
  find: OpenedFind;
  words: Words;
  times: CardTimes;
  opening: SharedValue<Opening>;
  others: CardTimes[];
  isHero: boolean;
  isBrief: boolean;
  isCramped: boolean;
  scale: number;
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
    const covered = isBrief
      ? others.reduce((most, { moment }) => Math.max(most, moment ? forwardAt(moment, timeOf(opening.value)) : 0), 0)
      : 0;
    return { opacity: seen * (1 - gone) * (1 - covered), transform: [{ translateY: (1 - seen) * 8 }] };
  });
  const isTold = isHero && !isBrief;
  return (
    <Animated.View
      className="absolute items-center"
      style={[frame, appears]}
      onLayout={({ nativeEvent }) => onHeight(nativeEvent.layout.height)}
    >
      <View
        className={cn("items-center gap-1", isTold ? "border-2 bg-night px-4 py-2" : "w-full")}
        style={isTold && { borderColor: TONES.plum.light, minWidth: NARROWEST_PLATE * scale }}
      >
        {isTold && !isCramped && (
          <PixelText scale={scale} style={{ color: RARITY_COLOURS[rarity] }}>
            {t.parcels.rarities[rarity]}
          </PixelText>
        )}
        {!(isBrief && isCramped) && (
          <PixelText scale={scale} className="text-center text-white">
            {words.name}
          </PixelText>
        )}
        {isTold && !isCramped && (
          <BodyText className="text-center text-white" style={bodySize(scale)}>
            {words.line}
          </BodyText>
        )}
        {isNew && <Tag text={t.parcels.isNew} tone="mint" scale={scale} />}
        {!isNew && rankedUp && <Tag text={t.parcels.rank(rank)} tone="butter" scale={scale} />}
        {!isNew && !rankedUp && copiesForNextRank !== null && (
          <Copies
            copies={copies}
            needed={copiesForNextRank}
            opening={opening}
            countsAt={labelAt + COUNT_AFTER_LABEL_MS}
            scale={scale}
            width={isTold ? NARROWEST_PLATE * scale - PLATE_SIDES : frame.width * 0.8}
          />
        )}
        {!isNew && !rankedUp && copiesForNextRank === null && (
          <PixelText scale={scale} className="text-glow">
            {t.parcels.complete}
          </PixelText>
        )}
      </View>
    </Animated.View>
  );
}
