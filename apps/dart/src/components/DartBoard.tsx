import { type Palette, usePalette } from "@purrphect/ui/lib/theme";
import { memo } from "react";
import Svg, { Circle, G, Path, Rect, Text as SvgText } from "react-native-svg";
import { BOARD_RADIUS, polar, RINGS, ringBands, SEGMENT_DEGREES, segmentCenter } from "@/game/board";
import { planOrder } from "@/game/predict";
import { BOARD_ORDER, info, type Segment, segmentFor } from "@/game/segments";

function arc(r1: number, r2: number, a1: number, a2: number) {
  const [x1, y1] = polar(r2, a1);
  const [x2, y2] = polar(r2, a2);
  const [x3, y3] = polar(r1, a2);
  const [x4, y4] = polar(r1, a1);
  return `M${x1} ${y1}A${r2} ${r2} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${r1} ${r1} 0 0 0 ${x4} ${y4}Z`;
}

function SegmentShape({
  segment,
  fill,
  stroke,
  strokeWidth,
}: {
  segment: Segment;
  fill: string;
  stroke: string;
  strokeWidth: number;
}) {
  const { number, multiplier } = info(segment);
  if (number === 0 || multiplier === 0) return null;
  if (number === 25) {
    return (
      <Circle
        r={multiplier === 2 ? RINGS.bull : RINGS.outerBull}
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
      />
    );
  }
  const i = BOARD_ORDER.indexOf(number);
  const a1 = i * SEGMENT_DEGREES - SEGMENT_DEGREES / 2;
  const a2 = a1 + SEGMENT_DEGREES;
  return ringBands(multiplier).map(([r1, r2]) => (
    <Path key={r1} d={arc(r1, r2, a1, a2)} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
  ));
}

type Heat = Partial<Record<Segment, number>>;

const NO_PLAN: readonly Segment[] = [];

const Face = memo(function Face({
  palette,
  plan,
  heat,
  labels,
}: {
  palette: Palette;
  plan: readonly Segment[];
  heat?: Heat;
  labels: boolean;
}) {
  const max = Math.max(1, ...Object.entries(heat ?? {}).flatMap(([s, n]) => (s === "Miss" ? [] : [n])));
  const fill = (segment: Segment, base: string) =>
    heat
      ? `${palette.pink}${Math.round((0.06 + ((heat[segment] ?? 0) / max) * 0.9) * 255)
          .toString(16)
          .padStart(2, "0")}`
      : base;
  const stroke = (segment: Segment) => (plan.includes(segment) ? palette.foreground : palette.boardFace);
  const width = (segment: Segment) => (plan.includes(segment) ? 4 : 1.5);

  return (
    <G>
      <Circle r={BOARD_RADIUS - 2} fill={palette.boardFace} />
      {BOARD_ORDER.map((n, i) => {
        const odd = i % 2 === 1;
        const single = odd ? palette.boardSingleAlt : palette.boardSingle;
        const ring = odd ? palette.mint : palette.pink;
        const parts: [Segment, string][] = [
          [segmentFor(n, 1), single],
          [segmentFor(n, 3), ring],
          [segmentFor(n, 2), ring],
        ];
        const [tx, ty] = polar(RINGS.numbers + 1, i * SEGMENT_DEGREES);
        return (
          <G key={n}>
            {parts.map(([segment, color]) => (
              <SegmentShape
                key={segment}
                segment={segment}
                fill={fill(segment, color)}
                stroke={stroke(segment)}
                strokeWidth={width(segment)}
              />
            ))}
            {labels && (
              <SvgText
                x={tx}
                y={ty + 7}
                fontSize={21}
                fontFamily="Nunito_800ExtraBold"
                fill={palette.foreground}
                textAnchor="middle"
              >
                {n}
              </SvgText>
            )}
          </G>
        );
      })}
      {(["25", "Bull"] as const).map((segment) => (
        <SegmentShape
          key={segment}
          segment={segment}
          fill={fill(segment, segment === "Bull" ? palette.pink : palette.mint)}
          stroke={stroke(segment)}
          strokeWidth={width(segment)}
        />
      ))}
      {[...new Set(plan)].map((segment) => {
        const [x, y] = segmentCenter(segment);
        const order = planOrder(plan, (s) => s === segment);
        const width = 12 + order.length * 7;
        return (
          <G key={segment} transform={`translate(${x + 14} ${y - 16})`}>
            <Rect x={-width / 2} y={-12} width={width} height={24} rx={12} fill={palette.foreground} />
            <SvgText y={5} fontSize={14} fontFamily="Nunito_800ExtraBold" fill={palette.background} textAnchor="middle">
              {order}
            </SvgText>
          </G>
        );
      })}
    </G>
  );
});

export function DartBoard({
  size,
  plan = NO_PLAN,
  heat,
  labels = true,
  highlight,
}: {
  size: number;
  plan?: readonly Segment[];
  heat?: Heat;
  labels?: boolean;
  highlight?: Segment;
}) {
  const palette = usePalette();
  return (
    <Svg
      width={size}
      height={size}
      viewBox={`${-BOARD_RADIUS} ${-BOARD_RADIUS} ${BOARD_RADIUS * 2} ${BOARD_RADIUS * 2}`}
    >
      <Face palette={palette} plan={plan} heat={heat} labels={labels} />
      {highlight && (
        <SegmentShape segment={highlight} fill={palette.butter} stroke={palette.foreground} strokeWidth={3} />
      )}
    </Svg>
  );
}
