import { Cat } from "@purrphect/ui/cat";
import { usePalette } from "@purrphect/ui/lib/theme";
import { cn } from "@purrphect/ui/lib/utils";
import { Text } from "@purrphect/ui/text";
import { useState } from "react";
import { View } from "react-native";
import { Circle, G, Line, Path, Text as SvgText } from "react-native-svg";
import { SegmentChips } from "@/components/SegmentChip";
import { bestTurn, type Leg, turnsIn } from "@/game/stats";
import { useSeriesColor } from "@/hooks/useSeriesColor";
import { useT } from "@/i18n/LanguageProvider";
import { AxisEnds, LegendItem, linePath, Plot } from "./Plot";
import { Row } from "./Row";
import { useHighlight, useStats } from "./StatsData";

const LABELS = 68;
const LABEL_GAP = 15;
const LABEL_TOP = 8;
const FADED = 0.18;

export function LegRace({ leg, height = 210, beside }: { leg: Leg; height?: number; beside?: boolean }) {
  const t = useT();
  const palette = usePalette();
  const seriesColor = useSeriesColor();
  const { player } = useStats();
  const { highlighted } = useHighlight();
  const [followed, setFollowed] = useState<string | null>(null);
  const inFront = highlighted ?? followed;
  const lines = leg.playerIds
    .map((id) => {
      const turns = turnsIn([leg], id);
      return { id, turns, left: [leg.start, ...turns.map((turn) => turn.before - turn.scored)] };
    })
    .sort((a, b) => (a.left.at(-1) ?? 0) - (b.left.at(-1) ?? 0) || a.turns.length - b.turns.length);
  const last = Math.max(...lines.map((l) => l.turns.length));
  const y = (left: number) => 8 + (1 - left / leg.start) * (height - 34);
  const opacity = (id: string) => (inFront && leg.playerIds.includes(inFront) && id !== inFront ? FADED : 1);

  const labels = lines.map((l) => ({ id: l.id, y: y(l.left.at(-1) ?? 0) }));
  for (let i = 1; i < labels.length; i++) {
    const [below, label] = [labels[i - 1], labels[i]];
    if (below && label) label.y = Math.min(label.y, below.y - LABEL_GAP);
  }
  const cutOff = Math.max(0, LABEL_TOP - (labels.at(-1)?.y ?? LABEL_TOP));

  return (
    <Plot
      label={t.stats.howItWent}
      height={height}
      beside={beside}
      positions={(width) => Array.from({ length: last + 1 }, (_, i) => 4 + (i * (width - LABELS - 4)) / last)}
      legend={<LegendItem>{t.stats.pointsLeft(leg.start)}</LegendItem>}
      callout={(i) => {
        const best = bestTurn(lines.flatMap((l) => l.turns[i - 1] ?? []));
        return i === 0
          ? { value: t.stats.start, detail: t.stats.toGo(leg.start) }
          : { value: t.stats.turn(i), detail: best ? t.stats.mostPoints(player(best.playerId).name, best.scored) : "" };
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
                  selected={followed === id}
                  onPress={() => setFollowed(followed === id ? null : id)}
                  className="min-h-16 gap-2"
                >
                  <Cat size={24} color={player(id).color} />
                  <View className="flex-1 gap-0.5">
                    <Text className="font-nunito-bold text-sm" numberOfLines={1}>
                      {player(id).name}
                    </Text>
                    {turn && <SegmentChips darts={turn.darts} />}
                  </View>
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
                d={linePath(left.map((v, i) => ({ x: xs[i] ?? 0, y: y(v) })))}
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
              <Circle
                cx={width - LABELS + 8}
                cy={label.y + cutOff}
                r={3.5}
                fill={seriesColor(player(label.id).color)}
              />
              <SvgText
                x={width - LABELS + 16}
                y={label.y + cutOff + 4}
                fontSize={12}
                fontFamily={label.id === leg.winnerId ? "Nunito_800ExtraBold" : "Nunito_600SemiBold"}
                fill={palette.foreground}
              >
                {player(label.id).name.slice(0, 8)}
              </SvgText>
            </G>
          ))}
          <AxisEnds from={t.stats.start} to={t.stats.turn(last)} x={xs.at(-1)} y={height - 2} />
        </G>
      )}
    </Plot>
  );
}
