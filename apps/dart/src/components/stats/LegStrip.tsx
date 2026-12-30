import { Cat } from "@purrphect/ui/cat";
import { usePalette } from "@purrphect/ui/lib/theme";
import { Text } from "@purrphect/ui/text";
import { router } from "expo-router";
import { View } from "react-native";
import { Circle, G, Rect } from "react-native-svg";
import { SegmentChips } from "@/components/SegmentChip";
import { byLegsWon, type Evening, legsWonBy, playersIn, turnsIn } from "@/game/stats";
import { useSeriesColor } from "@/hooks/useSeriesColor";
import { useT } from "@/i18n/LanguageProvider";
import { LegendItem, Plot } from "./Plot";
import { Row, RowText } from "./Row";
import { useHighlight, useStats } from "./StatsData";

const ROW = 36;
const NAMES = 88;
const COUNT = 28;
const FADED = 0.18;

export function LegStrip({
  evening,
  selected,
  onSelect,
}: {
  evening: Evening;
  selected?: number;
  onSelect?: (index: number) => void;
}) {
  const t = useT();
  const palette = usePalette();
  const seriesColor = useSeriesColor();
  const { player } = useStats();
  const { highlighted } = useHighlight();
  const { legs } = evening;
  const order = byLegsWon(legs, playersIn(evening));
  const rowY = (id: string) => order.indexOf(id) * ROW + ROW / 2;
  const slot = (width: number) => (width - NAMES - COUNT) / Math.max(1, legs.length);
  const dimmed = highlighted !== null && legs.some((l) => l.winnerId === highlighted);
  const winnerName = (id: string | null) => (id ? player(id).name : t.stats.nobodyWon);

  return (
    <View>
      <Plot
        label={t.stats.whoWonEachLeg}
        height={order.length * ROW}
        positions={(width) => legs.map((_, i) => NAMES + slot(width) * (i + 0.5))}
        legend={<LegendItem>{t.stats.legsInOrder(legs.length)}</LegendItem>}
        selected={selected}
        onPick={onSelect}
        callout={(i) => {
          const leg = legs[i];
          if (!leg) return { value: "", detail: "" };
          const darts = leg.winnerId ? turnsIn([leg], leg.winnerId).reduce((n, turn) => n + turn.charged, 0) : 0;
          return {
            value: leg.winnerId ? t.stats.inDarts(winnerName(leg.winnerId), darts) : t.stats.nobodyWon,
            detail: t.stats.legTitle(i + 1, leg.start),
          };
        }}
        below={
          onSelect
            ? undefined
            : (active) => {
                const leg = active === null ? undefined : legs[active];
                return (
                  <View className="mt-1 min-h-12 justify-center">
                    {leg && active !== null ? (
                      <Row onPress={() => router.push(`/stats/leg/${leg.id}`)} className="mx-0 bg-background">
                        <RowText title={t.stats.legTitle(active + 1, leg.start)} />
                        <SegmentChips darts={leg.turns.at(-1)?.darts ?? []} />
                      </Row>
                    ) : (
                      <Text className="text-xs text-muted-foreground">{t.stats.pickLeg}</Text>
                    )}
                  </View>
                );
              }
        }
      >
        {({ width, xs, active }) => {
          const band = Math.min(34, slot(width));
          const radius = Math.min(7, slot(width) * 0.42);
          const bandAt = (i: number, fill: string) => (
            <Rect
              x={(xs[i] ?? 0) - band / 2}
              y={0}
              width={band}
              height={order.length * ROW}
              rx={Math.min(10, band / 2)}
              fill={fill}
            />
          );
          return (
            <G>
              {selected !== undefined && bandAt(selected, palette.boardSingleAlt)}
              {active !== null && active !== selected && bandAt(active, palette.border)}
              {legs.map((leg, i) =>
                order.map((id) => {
                  const won = leg.winnerId === id;
                  return (
                    <Circle
                      key={`${leg.id}${id}`}
                      cx={xs[i]}
                      cy={rowY(id)}
                      r={won ? (i === active ? radius * 1.35 : radius) : Math.min(1.8, radius)}
                      fill={won ? seriesColor(player(id).color) : palette.mutedForeground}
                      opacity={won && dimmed && id !== highlighted ? FADED : 1}
                    />
                  );
                }),
              )}
            </G>
          );
        }}
      </Plot>
      <View pointerEvents="none" className="absolute inset-x-0 top-12">
        {order.map((id) => (
          <View key={id} style={{ height: ROW }} className="flex-row items-center gap-2">
            <Cat size={24} color={player(id).color} />
            <Text className="font-nunito-bold text-sm" style={{ width: NAMES - 34 }} numberOfLines={1}>
              {player(id).name}
            </Text>
            <Text className="flex-1 text-right font-nunito-black text-lg">{legsWonBy(legs, id)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
