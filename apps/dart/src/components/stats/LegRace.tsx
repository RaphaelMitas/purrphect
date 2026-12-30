import { Cat } from "@purrphect/ui/cat";
import { usePalette } from "@purrphect/ui/lib/theme";
import { cn } from "@purrphect/ui/lib/utils";
import { Text } from "@purrphect/ui/text";
import { useEffect } from "react";
import { View } from "react-native";
import { Circle, G, Line, Path, Text as SvgText } from "react-native-svg";
import { SegmentChips } from "@/components/SegmentChip";
import { type Leg, turnsIn } from "@/game/stats";
import { useSeriesColor } from "@/hooks/useSeriesColor";
import { useT } from "@/i18n/LanguageProvider";
import { LegendItem, Plot } from "./Plot";
import { Row } from "./Row";
import { useHighlight, useStats } from "./StatsData";

const LABELS = 68;
const LABEL_GAP = 15;
const FADED = 0.18;

export function LegRace({ leg, height = 210, beside }: { leg: Leg; height?: number; beside?: boolean }) {
  const t = useT();
  const palette = usePalette();
  const seriesColor = useSeriesColor();
  const { player } = useStats();
  const { highlighted, setHighlighted } = useHighlight();
  useEffect(() => () => setHighlighted(null), [setHighlighted]);
  const lines = leg.playerIds
    .map((id) => {
      const turns = turnsIn([leg], id);
      return { id, turns, left: [leg.start, ...turns.map((turn) => turn.before - turn.scored)] };
    })
    .sort((a, b) => (a.left.at(-1) ?? 0) - (b.left.at(-1) ?? 0) || a.turns.length - b.turns.length);
  const last = Math.max(...lines.map((l) => l.turns.length));
  const y = (left: number) => 8 + (1 - left / leg.start) * (height - 34);
  const opacity = (id: string) =>
    highlighted && leg.playerIds.includes(highlighted) && id !== highlighted ? FADED : 1;

  const labels = lines.map((l) => ({ id: l.id, y: y(l.left.at(-1) ?? 0) }));
  for (let i = 1; i < labels.length; i++) {
    const [below, label] = [labels[i - 1], labels[i]];
    if (below && label) label.y = Math.min(label.y, below.y - LABEL_GAP);
  }

  return (
    <Plot
      label={t.stats.howItWent}
      height={height}
      beside={beside}
      positions={(width) => Array.from({ length: last + 1 }, (_, i) => 4 + (i * (width - LABELS - 4)) / last)}
      legend={<LegendItem>{t.stats.pointsLeft(leg.start)}</LegendItem>}
      callout={(i) => {
        const best = lines
          .flatMap((l) => l.turns[i - 1] ?? [])
          .reduce<{ playerId: string; scored: number } | undefined>(
            (top, turn) => (turn.scored > (top?.scored ?? 0) ? turn : top),
            undefined,
          );
        return {
          value: i === 0 ? t.stats.start : t.stats.turn(i),
          detail: best ? t.stats.mostPoints(player(best.playerId).name, best.scored) : t.stats.toGo(leg.start),
        };
      }}
      below={(active) => {
        const at = active ?? last;
        return (
          <View className="mt-1">
            <View className="h-7 flex-row items-center gap-2">
              <Text className="flex-1 font-nunito-bold text-xs text-muted-foreground">
                {at === 0 ? t.stats.start : t.stats.turn(at)}
              </Text>
              <Text className="w-11 text-right text-xs text-muted-foreground">{t.stats.points}</Text>
              <Text className="w-11 text-right text-xs text-muted-foreground">{t.stats.left}</Text>
            </View>
            {lines.map(({ id, turns, left }) => {
              const turn = turns[at - 1];
              const remaining = left[Math.min(at, left.length - 1)] ?? leg.start;
              return (
                <Row
                  key={id}
                  playerId={id}
                  chevron={false}
                  selected={highlighted === id}
                  onPress={() => setHighlighted(highlighted === id ? null : id)}
                  className="min-h-11 gap-2"
                >
                  <Cat size={24} color={player(id).color} />
                  <Text className="flex-1 font-nunito-bold text-sm" numberOfLines={1}>
                    {player(id).name}
                  </Text>
                  {turn && <SegmentChips darts={turn.darts} />}
                  <Text className={cn("w-11 text-right text-sm", turn?.bust && "text-destructive-ink")}>
                    {turn ? (turn.bust ? t.stats.bust : turn.scored) : "–"}
                  </Text>
                  <Text className="w-11 text-right font-nunito-black text-base">
                    {remaining === 0 ? t.stats.out : remaining}
                  </Text>
                </Row>
              );
            })}
          </View>
        );
      }}
    >
      {({ width, xs, active }) => (
        <G>
          {[leg.start, leg.start / 2, 0].map((left) => (
            <Line key={left} x1={0} x2={width - LABELS} y1={y(left)} y2={y(left)} stroke={palette.border} />
          ))}
          {active !== null && (
            <Line
              x1={xs[active]}
              x2={xs[active]}
              y1={0}
              y2={height - 20}
              stroke={palette.foreground}
              strokeWidth={1.5}
            />
          )}
          {[...lines].reverse().map(({ id, left }) => (
            <G key={id} opacity={opacity(id)}>
              <Path
                d={left.map((v, i) => `${i ? "L" : "M"}${(xs[i] ?? 0).toFixed(1)} ${y(v).toFixed(1)}`).join("")}
                stroke={seriesColor(player(id).color)}
                strokeWidth={id === leg.winnerId ? 3.5 : 2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              {active !== null && left[active] !== undefined && (
                <Circle
                  cx={xs[active]}
                  cy={y(left[active])}
                  r={5.5}
                  fill={seriesColor(player(id).color)}
                  stroke={palette.card}
                  strokeWidth={2}
                />
              )}
            </G>
          ))}
          {labels.map((label) => (
            <G key={label.id} opacity={opacity(label.id)}>
              <Circle cx={width - LABELS + 8} cy={label.y} r={3.5} fill={seriesColor(player(label.id).color)} />
              <SvgText
                x={width - LABELS + 16}
                y={label.y + 4}
                fontSize={12}
                fontFamily={label.id === leg.winnerId ? "Nunito_800ExtraBold" : "Nunito_600SemiBold"}
                fill={palette.foreground}
              >
                {player(label.id).name.slice(0, 8)}
              </SvgText>
            </G>
          ))}
          <SvgText x={0} y={height - 2} fontSize={12} fontFamily="Nunito_600SemiBold" fill={palette.mutedForeground}>
            {t.stats.start}
          </SvgText>
          <SvgText
            x={xs.at(-1)}
            y={height - 2}
            fontSize={12}
            fontFamily="Nunito_600SemiBold"
            fill={palette.mutedForeground}
            textAnchor="end"
          >
            {t.stats.turn(last)}
          </SvgText>
        </G>
      )}
    </Plot>
  );
}
