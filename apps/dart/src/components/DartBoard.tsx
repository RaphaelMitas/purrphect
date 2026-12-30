import { type Palette, usePalette } from "@purrphect/ui/lib/theme";
import { memo } from "react";
import Svg, { Circle, G, Path, Rect, Text as SvgText } from "react-native-svg";
import { BOARD_RADIUS, polar, RINGS, ringBands, SEGMENT_DEGREES, segmentCenter } from "@/game/board";
import { planOrder } from "@/game/predict";
import { BOARD_ORDER, HALVES, info, type Landing, type Segment, segmentFor } from "@/game/segments";

function arc(r1: number, r2: number, a1: number, a2: number) {
  const [x1, y1] = polar(r2, a1);
  const [x2, y2] = polar(r2, a2);
  const [x3, y3] = polar(r1, a2);
  const [x4, y4] = polar(r1, a1);
  return `M${x1} ${y1}A${r2} ${r2} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${r1} ${r1} 0 0 0 ${x4} ${y4}Z`;
}

const circle = (r: number) => `M0 ${-r}A${r} ${r} 0 1 1 0 ${r}A${r} ${r} 0 1 1 0 ${-r}Z`;
const BULL = circle(RINGS.bull);
const AROUND_BULL = circle(RINGS.outerBull) + BULL;

function FieldShape({
  field: { segment, half },
  fill,
  stroke,
  strokeWidth,
}: {
  field: Landing;
  fill: string;
  stroke: string;
  strokeWidth: number;
}) {
  const { number, multiplier } = info(segment);
  if (number === 0 || multiplier === 0) return null;
  if (number === 25) {
    return (
      <Path
        d={multiplier === 2 ? BULL : AROUND_BULL}
        fillRule="evenodd"
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
      />
    );
  }
  const i = BOARD_ORDER.indexOf(number);
  const a1 = i * SEGMENT_DEGREES - SEGMENT_DEGREES / 2;
  const a2 = a1 + SEGMENT_DEGREES;
  return ringBands(multiplier)
    .filter((_, band) => half === null || HALVES[band] === half)
    .map(([r1, r2]) => <Path key={r1} d={arc(r1, r2, a1, a2)} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />);
}

const NO_PLAN: readonly Segment[] = [];

const Face = memo(function Face({
  palette,
  plan,
  fill,
  labels,
}: {
  palette: Palette;
  plan: readonly Segment[];
  fill?: (field: Landing) => string;
  labels: boolean;
}) {
  const stroke = (segment: Segment) => (plan.includes(segment) ? palette.foreground : palette.boardFace);
  const width = (segment: Segment) => (plan.includes(segment) ? 4 : 1.5);

  return (
    <G>
      <Circle r={BOARD_RADIUS - 2} fill={palette.boardFace} />
      {BOARD_ORDER.map((n, i) => {
        const odd = i % 2 === 1;
        const single = odd ? palette.boardSingleAlt : palette.boardSingle;
        const ring = odd ? palette.mint : palette.pink;
        const parts: [Landing, string][] = [
          [{ segment: segmentFor(n, 1), half: "inner" }, single],
          [{ segment: segmentFor(n, 1), half: "outer" }, single],
          [{ segment: segmentFor(n, 3), half: null }, ring],
          [{ segment: segmentFor(n, 2), half: null }, ring],
        ];
        const [tx, ty] = polar(RINGS.numbers + 1, i * SEGMENT_DEGREES);
        return (
          <G key={n}>
            {parts.map(([field, color]) => (
              <FieldShape
                key={`${field.segment} ${field.half}`}
                field={field}
                fill={fill?.(field) ?? color}
                stroke={stroke(field.segment)}
                strokeWidth={width(field.segment)}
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
        <FieldShape
          key={segment}
          field={{ segment, half: null }}
          fill={fill?.({ segment, half: null }) ?? (segment === "Bull" ? palette.pink : palette.mint)}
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
  fill,
  labels = true,
  highlight,
}: {
  size: number;
  plan?: readonly Segment[];
  fill?: (field: Landing) => string;
  labels?: boolean;
  highlight?: Landing | null;
}) {
  const palette = usePalette();
  return (
    <Svg
      width={size}
      height={size}
      viewBox={`${-BOARD_RADIUS} ${-BOARD_RADIUS} ${BOARD_RADIUS * 2} ${BOARD_RADIUS * 2}`}
    >
      <Face palette={palette} plan={plan} fill={fill} labels={labels} />
      {highlight && <FieldShape field={highlight} fill={palette.butter} stroke={palette.foreground} strokeWidth={3} />}
    </Svg>
  );
}
