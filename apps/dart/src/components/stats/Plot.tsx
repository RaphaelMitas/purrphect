import { useLayoutSize } from "@purrphect/ui/hooks/use-layout-size";
import { usePalette } from "@purrphect/ui/lib/theme";
import { cn } from "@purrphect/ui/lib/utils";
import { Text } from "@purrphect/ui/text";
import { type ComponentProps, type ReactNode, useState } from "react";
import { View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useSimultaneousGestures,
  useTapGesture,
} from "react-native-gesture-handler";
import Svg, { Text as SvgText } from "react-native-svg";
import { useHover } from "@/hooks/useHover";

interface PlotFrame {
  width: number;
  xs: number[];
  active: number | null;
}

interface Callout {
  value: string;
  detail: string;
}

const HEAD = 48;
const BUBBLE_FONT_SCALE = 1.3;

function nearest(xs: readonly number[], x: number): number {
  return xs.reduce((best, at, i) => (Math.abs(at - x) < Math.abs((xs[best] ?? 0) - x) ? i : best), 0);
}

function CalloutBubble({ callout, x, width }: { callout: Callout; x: number; width: number }) {
  const [size, onLayout] = useLayoutSize();
  const left = Math.max(0, Math.min(width - size.width, x - size.width / 2));
  return (
    <View
      onLayout={onLayout}
      className="absolute top-0 rounded-xl bg-foreground px-2.5 py-1"
      style={{ left, opacity: size.width ? 1 : 0 }}
    >
      <Text
        className="font-nunito-black text-base leading-5 text-background"
        numberOfLines={1}
        maxFontSizeMultiplier={BUBBLE_FONT_SCALE}
      >
        {callout.value}
      </Text>
      <Text className="text-xs leading-4 text-background" numberOfLines={1} maxFontSizeMultiplier={BUBBLE_FONT_SCALE}>
        {callout.detail}
      </Text>
    </View>
  );
}

export function Plot({
  label,
  height,
  positions,
  legend,
  callout,
  selected = null,
  onPick,
  below,
  beside,
  children,
}: {
  label: string;
  height: number;
  positions: (width: number) => number[];
  legend: ReactNode;
  callout: (index: number) => Callout | undefined;
  selected?: number | null;
  onPick?: (index: number) => void;
  below?: (active: number | null) => ReactNode;
  beside?: boolean;
  children: (frame: PlotFrame) => ReactNode;
}) {
  const [{ width }, onLayout] = useLayoutSize();
  const [pointed, setPointed] = useState<number | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const xs = positions(width);
  const chosen = pointed ?? picked;
  const active = chosen !== null && chosen < xs.length ? chosen : null;
  const pick = onPick ?? setPicked;

  const hover = useHover((x) => setPointed(x === null ? null : nearest(xs, x)), "plot-hover");
  const pan = usePanGesture({
    testID: "plot-pan",
    runOnJS: true,
    activeOffsetX: [-6, 6],
    failOffsetY: [-12, 12],
    onActivate: (e) => setPointed(nearest(xs, e.x)),
    onUpdate: (e) => setPointed(nearest(xs, e.x)),
    onDeactivate: (e) => pick(nearest(xs, e.x)),
    onFinalize: () => setPointed(null),
  });
  const tap = useTapGesture({ testID: "plot-tap", runOnJS: true, onActivate: (e) => pick(nearest(xs, e.x)) });
  const gesture = useSimultaneousGestures(hover, useExclusiveGestures(pan, tap));

  const shown = active === null ? undefined : callout(active);
  const focus = active ?? selected;
  const spoken = focus === null ? undefined : callout(focus);
  const step = (by: number) => pick(Math.max(0, Math.min(xs.length - 1, focus === null ? xs.length - 1 : focus + by)));

  return (
    <View className={cn(beside && "flex-row items-start gap-5")}>
      <GestureDetector gesture={gesture}>
        <View
          onLayout={onLayout}
          className={cn(beside && "flex-1")}
          collapsable={false}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={label}
          accessibilityValue={{ text: spoken && [spoken.value, spoken.detail].filter(Boolean).join(", ") }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(e) => step(e.nativeEvent.actionName === "increment" ? 1 : -1)}
        >
          <View style={{ height: HEAD }}>
            {shown && active !== null ? (
              <CalloutBubble callout={shown} x={xs[active] ?? 0} width={width} />
            ) : (
              <View className="h-10 flex-row items-center gap-3">{legend}</View>
            )}
          </View>
          <View style={{ height }}>
            {width > 0 && (
              <Svg width={width} height={height}>
                {children({ width, xs, active })}
              </Svg>
            )}
          </View>
        </View>
      </GestureDetector>
      {below && <View className={cn(beside && "w-80")}>{below(active)}</View>}
    </View>
  );
}

export function linePath(points: { x: number; y: number | null }[]): string {
  return points
    .map(({ x, y }, i) => (y === null ? "" : `${points[i - 1]?.y == null ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`))
    .join("");
}

export function AxisText(props: ComponentProps<typeof SvgText>) {
  const palette = usePalette();
  return <SvgText fontSize={12} fontFamily="Nunito_600SemiBold" fill={palette.mutedForeground} {...props} />;
}

export function AxisEnds({ from, to, x, y }: { from: string; to: string; x: number | undefined; y: number }) {
  return (
    <>
      <AxisText x={0} y={y}>
        {from}
      </AxisText>
      <AxisText x={x} y={y} textAnchor="end">
        {to}
      </AxisText>
    </>
  );
}

export function LegendItem({ color, shape, children }: { color?: string; shape?: "dot" | "line"; children: string }) {
  return (
    <View className="shrink flex-row items-center gap-1.5">
      {color && (
        <View
          className={shape === "line" ? "h-1 w-4 rounded-full" : "size-2 rounded-full"}
          style={{ backgroundColor: color }}
        />
      )}
      <Text className="shrink text-xs text-muted-foreground" numberOfLines={1}>
        {children}
      </Text>
    </View>
  );
}
