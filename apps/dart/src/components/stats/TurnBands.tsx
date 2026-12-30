import { usePalette } from "@purrphect/ui/lib/theme";
import { Panel } from "@purrphect/ui/panel";
import { G, Rect, Text as SvgText } from "react-native-svg";
import { scoringTurns, TURN_BANDS, type Turn, turnBands } from "@/game/stats";
import { useSeriesColor } from "@/hooks/useSeriesColor";
import { useT } from "@/i18n/LanguageProvider";
import { AxisText, LegendItem, Plot } from "./Plot";

const HEIGHT = 140;
const RESTING = 0.55;

export function TurnBands({ turns, color }: { turns: Turn[]; color: string }) {
  const t = useT();
  const palette = usePalette();
  const seriesColor = useSeriesColor();
  const scored = scoringTurns(turns);
  const counts = turnBands(scored);
  const most = Math.max(1, ...counts);

  return (
    <Panel title={t.stats.turnBands} hint={t.stats.lastTen}>
      <Plot
        label={t.stats.turnBands}
        height={HEIGHT}
        positions={(width) => counts.map((_, i) => (width / counts.length) * (i + 0.5))}
        legend={<LegendItem>{t.stats.bandsNote(scored.length)}</LegendItem>}
        callout={(i) => {
          const count = counts[i] ?? 0;
          const band = TURN_BANDS[i] ?? "";
          return {
            value: t.stats.bandTurns(count),
            detail: count ? t.stats.bandShare(band, Math.max(1, Math.round(scored.length / count))) : band,
          };
        }}
      >
        {({ width, xs, active }) => (
          <G>
            {counts.map((count, i) => {
              const barHeight = Math.max(2, (count / most) * (HEIGHT - 44));
              const barWidth = width / counts.length - 6;
              return (
                <G key={TURN_BANDS[i]}>
                  <Rect
                    x={(xs[i] ?? 0) - barWidth / 2}
                    y={HEIGHT - 20 - barHeight}
                    width={barWidth}
                    height={barHeight}
                    rx={5}
                    fill={seriesColor(color)}
                    opacity={i === active ? 1 : RESTING}
                  />
                  <SvgText
                    x={xs[i]}
                    y={HEIGHT - 26 - barHeight}
                    fontSize={13}
                    fontFamily="Nunito_800ExtraBold"
                    fill={palette.foreground}
                    textAnchor="middle"
                  >
                    {count}
                  </SvgText>
                  <AxisText x={xs[i]} y={HEIGHT - 4} textAnchor="middle">
                    {TURN_BANDS[i]}
                  </AxisText>
                </G>
              );
            })}
          </G>
        )}
      </Plot>
    </Panel>
  );
}
