import { usePalette } from "@purrphect/ui/lib/theme";
import { Text } from "@purrphect/ui/text";
import { useMemo } from "react";
import { Circle, G, Line, Path, Text as SvgText } from "react-native-svg";
import { type FormPoint, form, legsWith, legsWonBy } from "@/game/stats";
import { useSeriesColor } from "@/hooks/useSeriesColor";
import { useT } from "@/i18n/LanguageProvider";
import { shortDate, whole } from "@/lib/format";
import { AxisEnds, AxisText, LegendItem, linePath, Plot } from "./Plot";
import { PickedRow, RowText } from "./Row";
import { useHighlight, useStats } from "./StatsData";
import { openEvening } from "./Tables";

const SHOWN = 40;
const AXIS = 40;
const NO_RIVALS: string[] = [];

const latestAt = (points: readonly FormPoint[], at: number) => points.findLast((p) => p.evening.at <= at)?.rolling;

export function FormChart({
  playerId,
  rivals = NO_RIVALS,
  height = 132,
}: {
  playerId: string;
  rivals?: string[];
  height?: number;
}) {
  const t = useT();
  const palette = usePalette();
  const seriesColor = useSeriesColor();
  const { evenings, player } = useStats();
  const { highlighted } = useHighlight();
  const { points, others } = useMemo(() => {
    const points = form(evenings, playerId).slice(-SHOWN);
    const others = rivals.map((id) => {
      const rivalForm = form(evenings, id);
      return { id, values: points.map((p) => latestAt(rivalForm, p.evening.at) ?? null) };
    });
    return { points, others };
  }, [evenings, playerId, rivals]);
  if (points.length < 2) {
    return <Text className="text-xs text-muted-foreground">{t.stats.lineSoon}</Text>;
  }

  const color = seriesColor(player(playerId).color);
  const quiet = `${palette.mutedForeground}66`;
  const values = [...points.flatMap((p) => [p.value, p.rolling]), ...others.flatMap((o) => o.values)].filter(
    (v) => v !== null,
  );
  const low = Math.floor(Math.min(...values) / 10) * 10;
  const high = Math.max(low + 10, Math.ceil(Math.max(...values) / 10) * 10);
  const y = (v: number) => 8 + (1 - (v - low) / (high - low)) * (height - 32);
  const last = points.at(-1);
  const lastY = last?.rolling == null ? null : y(last.rolling);

  return (
    <Plot
      label={t.stats.scoringLabel(player(playerId).name)}
      height={height}
      positions={(width) => points.map((_, i) => 8 + (i * (width - 8 - AXIS)) / (points.length - 1))}
      legend={
        <>
          <LegendItem color={palette.mutedForeground} shape="dot">
            {t.stats.oneEvening}
          </LegendItem>
          {lastY !== null && (
            <LegendItem color={color} shape="line">
              {t.stats.tenTogether}
            </LegendItem>
          )}
          {others.length > 0 && (
            <LegendItem color={quiet} shape="line">
              {t.stats.rivals}
            </LegendItem>
          )}
        </>
      }
      callout={(i) => {
        const p = points[i];
        if (!p) return { value: "", detail: "" };
        const date = shortDate(t, p.evening.at);
        return {
          value: whole(p.value),
          detail: p.rolling === null ? date : t.stats.rolling(date, Math.round(p.rolling), p.over),
        };
      }}
      below={(active) => {
        const evening = active === null ? undefined : points[active]?.evening;
        const legs = evening ? legsWith([evening], playerId) : [];
        return (
          <PickedRow hint={t.stats.formHint} onPress={evening && (() => openEvening(evening.id))}>
            <RowText title={shortDate(t, evening?.at ?? 0)} />
            <Text className="text-sm text-muted-foreground">
              {t.stats.legsOf(legsWonBy(legs, playerId), legs.length)}
            </Text>
          </PickedRow>
        );
      }}
    >
      {({ width, xs, active }) => {
        const at = active === null ? undefined : points[active];
        const activeX = active === null ? 0 : (xs[active] ?? 0);
        return (
          <G>
            {[low, (low + high) / 2, high].map((v) => (
              <G key={v}>
                <Line x1={0} x2={width - AXIS + 4} y1={y(v)} y2={y(v)} stroke={palette.border} />
                {(lastY === null || Math.abs(lastY - y(v)) > 16) && (
                  <AxisText x={width} y={y(v) + 4} textAnchor="end">
                    {v}
                  </AxisText>
                )}
              </G>
            ))}
            {[...others]
              .sort((a, b) => Number(a.id === highlighted) - Number(b.id === highlighted))
              .map((o) => (
                <Path
                  key={o.id}
                  d={linePath(o.values.map((v, i) => ({ x: xs[i] ?? 0, y: v === null ? null : y(v) })))}
                  stroke={o.id === highlighted ? seriesColor(player(o.id).color) : quiet}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              ))}
            {points.map((p, i) => (
              <Circle key={p.evening.id} cx={xs[i]} cy={y(p.value)} r={4} fill={palette.mutedForeground} />
            ))}
            <Path
              d={linePath(points.map((p, i) => ({ x: xs[i] ?? 0, y: p.rolling === null ? null : y(p.rolling) })))}
              stroke={color}
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            {last && lastY !== null && (
              <>
                <Circle cx={xs.at(-1)} cy={lastY} r={5.5} fill={color} stroke={palette.card} strokeWidth={2} />
                <SvgText
                  x={width}
                  y={lastY + 5}
                  fontSize={16}
                  fontFamily="Nunito_800ExtraBold"
                  fill={palette.foreground}
                  textAnchor="end"
                >
                  {whole(last.rolling)}
                </SvgText>
              </>
            )}
            <AxisEnds
              from={shortDate(t, points[0]?.evening.at ?? 0)}
              to={shortDate(t, last?.evening.at ?? 0)}
              x={xs.at(-1)}
              y={height - 2}
            />
            {at && (
              <>
                <Line x1={activeX} x2={activeX} y1={0} y2={height - 20} stroke={palette.foreground} strokeWidth={1.5} />
                {at.rolling !== null && (
                  <Circle cx={activeX} cy={y(at.rolling)} r={5} fill={color} stroke={palette.card} strokeWidth={2} />
                )}
                <Circle
                  cx={activeX}
                  cy={y(at.value)}
                  r={7.5}
                  fill={palette.foreground}
                  stroke={palette.card}
                  strokeWidth={2.5}
                />
              </>
            )}
          </G>
        );
      }}
    </Plot>
  );
}
