import { useLayoutSize } from "@purrphect/ui/hooks/use-layout-size";
import { Panel } from "@purrphect/ui/panel";
import { Text } from "@purrphect/ui/text";
import { useCallback, useMemo, useState } from "react";
import { View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import { DartBoard } from "@/components/DartBoard";
import { SegmentChip, segmentName } from "@/components/SegmentChip";
import { segmentAt } from "@/game/board";
import type { Segment } from "@/game/segments";
import { dartsLanded, type Turn } from "@/game/stats";
import type { Point } from "@/hooks/useHover";
import { usePointing } from "@/hooks/usePointing";
import { useSeriesColor } from "@/hooks/useSeriesColor";
import { useT } from "@/i18n/LanguageProvider";
import { percent } from "@/lib/format";

const LARGEST = 340;
const FAINTEST = 0.06;

export function HeatBoard({ turns, color }: { turns: Turn[]; color: string }) {
  const t = useT();
  const tint = useSeriesColor()(color);
  const [{ width }, onLayout] = useLayoutSize();
  const [pointed, setPointed] = useState<Segment | null>(null);
  const [picked, setPicked] = useState<Segment | null>(null);
  const active = pointed ?? picked;
  const size = Math.min(width, LARGEST);

  const landed = useMemo(() => dartsLanded(turns), [turns]);
  const ranked = [...landed].sort(([, a], [, b]) => b - a).map(([segment]) => segment);
  const total = [...landed.values()].reduce((sum, n) => sum + n, 0);
  const fill = useCallback(
    (segment: Segment) => {
      const most = Math.max(1, ...[...landed].map(([s, n]) => (s === "Miss" ? 0 : n)));
      const strength = FAINTEST + Math.sqrt((landed.get(segment) ?? 0) / most) * (1 - FAINTEST);
      return `${tint}${Math.round(strength * 255)
        .toString(16)
        .padStart(2, "0")}`;
    },
    [landed, tint],
  );

  const at = ({ x, y }: Point) => segmentAt(x, y, size, size);
  const gesture = usePointing(
    (point) => setPointed(point && at(point)),
    (point) => setPicked(at(point)),
  );
  const step = (by: number) => {
    const next = active ? ranked.indexOf(active) + by : 0;
    setPicked(ranked[Math.max(0, Math.min(ranked.length - 1, next))] ?? null);
  };
  const share = (segment: Segment) => {
    const count = landed.get(segment) ?? 0;
    return `${t.stats.darts(count)}, ${percent(t, count / total)}`;
  };

  if (total === 0) return null;
  return (
    <Panel title={t.stats.dartsLand} hint={t.stats.lastTen}>
      <View onLayout={onLayout} className="items-center">
        <GestureDetector gesture={gesture}>
          <View
            collapsable={false}
            style={{ width: size, height: size }}
            accessible
            accessibilityRole="adjustable"
            accessibilityLabel={t.stats.dartsLand}
            accessibilityValue={{ text: active ? `${segmentName(t, active)}, ${share(active)}` : t.stats.darts(total) }}
            accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
            onAccessibilityAction={(e) => step(e.nativeEvent.actionName === "increment" ? 1 : -1)}
          >
            {size > 0 && <DartBoard size={size} fill={fill} highlight={active ?? undefined} />}
          </View>
        </GestureDetector>
      </View>
      <View className="min-h-7 flex-row items-center justify-center gap-2">
        {active ? (
          <>
            <SegmentChip segment={active} size="sm" />
            <Text className="text-sm">{share(active)}</Text>
          </>
        ) : (
          <Text className="text-xs text-muted-foreground">{t.stats.boardHint(total)}</Text>
        )}
      </View>
    </Panel>
  );
}
