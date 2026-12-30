import { cn } from "@purrphect/ui/lib/utils";
import { Text } from "@purrphect/ui/text";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import { SegmentChips } from "@/components/SegmentChip";
import { label, type Segment } from "@/game/segments";
import { DOUBLES, type Turn } from "@/game/stats";
import { useHover } from "@/hooks/useHover";
import { useSeriesColor } from "@/hooks/useSeriesColor";
import { useT } from "@/i18n/LanguageProvider";
import { shortDate } from "@/lib/format";
import { PickedRow, RowText } from "./Row";
import { openLeg } from "./Tables";

function Dot({
  name,
  color,
  active,
  onPoint,
  onPick,
}: {
  name: string;
  color: string;
  active: boolean;
  onPoint: (over: boolean) => void;
  onPick: () => void;
}) {
  const hover = useHover((x) => onPoint(x !== null));
  return (
    <GestureDetector gesture={hover}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={name}
        accessibilityState={{ selected: active }}
        onPress={onPick}
        hitSlop={4}
        className="size-7 items-center justify-center active:opacity-70"
      >
        <View className={cn("rounded-full", active ? "size-6" : "size-4")} style={{ backgroundColor: color }} />
      </Pressable>
    </GestureDetector>
  );
}

export function DoubleDots({ collected, color }: { collected: Map<Segment, Turn[]>; color: string }) {
  const t = useT();
  const seriesColor = useSeriesColor();
  const [pointed, setPointed] = useState<Turn | null>(null);
  const [picked, setPicked] = useState<Turn | null>(null);
  const active = pointed ?? picked;
  const missing = DOUBLES.filter((double) => !collected.has(double));

  if (collected.size === 0) return <Text className="text-sm text-muted-foreground">{t.stats.noFinishes}</Text>;
  return (
    <View>
      {[...collected]
        .sort(([, a], [, b]) => b.length - a.length)
        .map(([double, finishes]) => (
          <View key={double} className="min-h-9 flex-row items-center">
            <Text className="w-12 font-nunito-black text-sm">{label(double)}</Text>
            <View className="flex-1 flex-row flex-wrap">
              {finishes.map((finish) => (
                <Dot
                  key={finish.legId}
                  name={`${label(double)}, ${finish.scored}, ${shortDate(t, finish.at)}`}
                  color={seriesColor(color)}
                  active={finish === active}
                  onPoint={(over) => setPointed((now) => (over ? finish : now === finish ? null : now))}
                  onPick={() => setPicked(finish)}
                />
              ))}
            </View>
            <Text className="w-8 text-right font-nunito-black text-sm">{finishes.length}</Text>
          </View>
        ))}
      <PickedRow hint={t.stats.tapDouble} onPress={active ? () => openLeg(active.legId) : undefined}>
        <RowText title={String(active?.scored)}>{shortDate(t, active?.at ?? 0)}</RowText>
        <SegmentChips darts={active?.darts ?? []} />
      </PickedRow>
      {missing.length > 0 && (
        <Text className="text-xs text-muted-foreground">
          {t.stats.stillMissing(missing.map((double) => label(double)).join(", "))}
        </Text>
      )}
    </View>
  );
}
