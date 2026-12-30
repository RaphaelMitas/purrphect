import { cn } from "@purrphect/ui/lib/utils";
import { Text } from "@purrphect/ui/text";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { SegmentChips } from "@/components/SegmentChip";
import { label } from "@/game/segments";
import { collectedDoubles, DOUBLES, type Turn } from "@/game/stats";
import { useSeriesColor } from "@/hooks/useSeriesColor";
import { useT } from "@/i18n/LanguageProvider";
import { shortDate } from "@/lib/format";
import { Row, RowText } from "./Row";

export function DoubleDots({ turns, color }: { turns: Turn[]; color: string }) {
  const t = useT();
  const seriesColor = useSeriesColor();
  const [picked, setPicked] = useState<Turn | null>(null);
  const collected = collectedDoubles(turns);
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
                <Pressable
                  key={finish.legId}
                  accessibilityRole="button"
                  accessibilityLabel={`${label(double)}, ${finish.scored}, ${shortDate(t, finish.at)}`}
                  accessibilityState={{ selected: finish === picked }}
                  onPress={() => setPicked(finish)}
                  hitSlop={4}
                  className="size-7 items-center justify-center active:opacity-70"
                >
                  <View
                    className={cn("rounded-full", finish === picked ? "size-6" : "size-4")}
                    style={{ backgroundColor: seriesColor(color) }}
                  />
                </Pressable>
              ))}
            </View>
            <Text className="w-8 text-right font-nunito-black text-sm">{finishes.length}</Text>
          </View>
        ))}
      <View className="mt-1 min-h-12 justify-center">
        {picked ? (
          <Row onPress={() => router.push(`/stats/leg/${picked.legId}`)} className="mx-0 bg-background">
            <RowText title={String(picked.scored)}>{shortDate(t, picked.at)}</RowText>
            <SegmentChips darts={picked.darts} />
          </Row>
        ) : (
          <Text className="text-xs text-muted-foreground">{t.stats.tapDouble}</Text>
        )}
      </View>
      {missing.length > 0 && (
        <Text className="text-xs text-muted-foreground">
          {t.stats.stillMissing(missing.map((double) => label(double)).join(", "))}
        </Text>
      )}
    </View>
  );
}
