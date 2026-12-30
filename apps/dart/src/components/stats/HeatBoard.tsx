import { useLayoutSize } from "@purrphect/ui/hooks/use-layout-size";
import { Panel } from "@purrphect/ui/panel";
import { Text } from "@purrphect/ui/text";
import { useMemo, useState } from "react";
import { View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import { DartBoard } from "@/components/DartBoard";
import { SegmentChip, segmentName } from "@/components/SegmentChip";
import { FIELDS, landingAt } from "@/game/board";
import { HALVES, type Landing, label, type Segment } from "@/game/segments";
import { dartsLanded, heatOf, type Turn } from "@/game/stats";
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
  const [pointed, setPointed] = useState<Landing | null>(null);
  const [picked, setPicked] = useState<Landing | null>(null);
  const active = pointed ?? picked;
  const size = Math.min(width, LARGEST);

  const landed = useMemo(() => dartsLanded(turns), [turns]);
  const total = [...landed.values()].reduce((sum, field) => sum + field.total, 0);
  const fill = useMemo(() => {
    const most = Math.max(1, ...FIELDS.map((field) => heatOf(landed, field)));
    return (field: Landing) => {
      const strength = FAINTEST + Math.sqrt(heatOf(landed, field) / most) * (1 - FAINTEST);
      return `${tint}${Math.round(strength * 255)
        .toString(16)
        .padStart(2, "0")}`;
    };
  }, [landed, tint]);

  const halvesKnown = (segment: Segment) => {
    const field = landed.get(segment);
    return field !== undefined && field.inner + field.outer > 0;
  };
  const at = ({ x, y }: Point): Landing => {
    const { segment, half } = landingAt(x, y, size, size);
    return { segment, half: halvesKnown(segment) ? half : null };
  };
  const gesture = usePointing(
    (point) => setPointed(point && at(point)),
    (point) => setPicked(at(point)),
  );

  const stops = [...landed.keys()]
    .flatMap((segment): Landing[] =>
      halvesKnown(segment) ? HALVES.map((half) => ({ segment, half })) : [{ segment, half: null }],
    )
    .sort((a, b) => heatOf(landed, b) - heatOf(landed, a));
  const step = (by: number) => {
    const now = stops.findIndex((stop) => stop.segment === active?.segment && stop.half === active.half);
    setPicked(stops[Math.max(0, Math.min(stops.length - 1, now + by))] ?? null);
  };

  const describe = ({ segment, half }: Landing) => {
    const field = landed.get(segment) ?? { total: 0, inner: 0, outer: 0 };
    const all = `${t.stats.darts(field.total)}, ${percent(t, field.total / total)}`;
    return half ? [t.stats.inHalf[half](t.stats.darts(field[half])), t.stats.allSingles(label(segment), all)] : [all];
  };
  const [headline, rest] = active ? describe(active) : [];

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
            accessibilityValue={{
              text: active
                ? [segmentName(t, active.segment), headline, rest].filter(Boolean).join(", ")
                : t.stats.darts(total),
            }}
            accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
            onAccessibilityAction={(e) => step(e.nativeEvent.actionName === "increment" ? 1 : -1)}
          >
            {size > 0 && <DartBoard size={size} fill={fill} highlight={active} />}
          </View>
        </GestureDetector>
      </View>
      <View className="min-h-12 items-center justify-center gap-1">
        {active ? (
          <>
            <View className="flex-row items-center gap-2">
              <SegmentChip segment={active.segment} size="sm" />
              <Text className="shrink text-sm">{headline}</Text>
            </View>
            {rest && <Text className="text-center text-xs text-muted-foreground">{rest}</Text>}
          </>
        ) : (
          <Text className="text-xs text-muted-foreground">{t.stats.boardHint(total)}</Text>
        )}
      </View>
    </Panel>
  );
}
