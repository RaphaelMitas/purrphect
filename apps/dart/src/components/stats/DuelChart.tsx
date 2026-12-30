import { usePalette } from "@purrphect/ui/lib/theme";
import { G, Line, Rect } from "react-native-svg";
import type { Player } from "@/db/repo";
import { type Evening, legsWith, legsWonBy, mostLegs } from "@/game/stats";
import { useSeriesColor } from "@/hooks/useSeriesColor";
import { useT } from "@/i18n/LanguageProvider";
import { shortDate } from "@/lib/format";
import { AxisEnds, LegendItem, Plot } from "./Plot";
import { PickedRow, RowText } from "./Row";
import { useStats } from "./StatsData";
import { openEvening } from "./Tables";

const HEIGHT = 150;
const MIDDLE = (HEIGHT - 18) / 2;

export function DuelChart({ evenings, players: [a, b] }: { evenings: Evening[]; players: [Player, Player] }) {
  const t = useT();
  const palette = usePalette();
  const seriesColor = useSeriesColor();
  const { player } = useStats();
  const shared = evenings.map((evening) => {
    const legs = legsWith([evening], a.id, b.id);
    return { evening, a: legsWonBy(legs, a.id), b: legsWonBy(legs, b.id) };
  });
  const most = Math.max(1, ...shared.flatMap((s) => [s.a, s.b]));
  const barHeight = (won: number) => (won / most) * (MIDDLE - 4);

  return (
    <Plot
      label={`${t.and([a.name, b.name])}, ${t.stats.byEvening}`}
      height={HEIGHT}
      positions={(width) => shared.map((_, i) => (width / shared.length) * (i + 0.5))}
      legend={
        <>
          <LegendItem color={seriesColor(a.color)}>{t.stats.above(a.name)}</LegendItem>
          <LegendItem color={seriesColor(b.color)}>{t.stats.below(b.name)}</LegendItem>
        </>
      }
      callout={(i) => {
        const s = shared[i];
        return s ? { value: `${s.a} : ${s.b}`, detail: shortDate(t, s.evening.at) } : { value: "", detail: "" };
      }}
      below={(active) => {
        const evening = active === null ? undefined : shared[active]?.evening;
        return (
          <PickedRow hint={t.stats.formHint} onPress={evening && (() => openEvening(evening.id))}>
            <RowText title={shortDate(t, evening?.at ?? 0)}>
              {t.stats.night(mostLegs(evening?.legs ?? []).playerIds.map((id) => player(id).name))}
            </RowText>
          </PickedRow>
        );
      }}
    >
      {({ width, xs, active }) => {
        const slot = width / Math.max(1, shared.length);
        const barWidth = Math.min(28, slot - 6);
        return (
          <G>
            {active !== null && (
              <Rect
                x={(xs[active] ?? 0) - slot / 2 + 1}
                y={0}
                width={slot - 2}
                height={HEIGHT - 18}
                rx={10}
                fill={palette.border}
              />
            )}
            {shared.map((s, i) => (
              <G key={s.evening.id}>
                <Rect
                  x={(xs[i] ?? 0) - barWidth / 2}
                  y={MIDDLE - 1 - barHeight(s.a)}
                  width={barWidth}
                  height={barHeight(s.a)}
                  rx={4}
                  fill={seriesColor(a.color)}
                />
                <Rect
                  x={(xs[i] ?? 0) - barWidth / 2}
                  y={MIDDLE + 1}
                  width={barWidth}
                  height={barHeight(s.b)}
                  rx={4}
                  fill={seriesColor(b.color)}
                />
              </G>
            ))}
            <Line x1={0} x2={width} y1={MIDDLE} y2={MIDDLE} stroke={palette.mutedForeground} />
            <AxisEnds
              from={shortDate(t, shared[0]?.evening.at ?? 0)}
              to={shortDate(t, shared.at(-1)?.evening.at ?? 0)}
              x={width}
              y={HEIGHT - 2}
            />
          </G>
        );
      }}
    </Plot>
  );
}
