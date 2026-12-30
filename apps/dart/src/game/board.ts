import { BOARD_ORDER, HALVES, info, type Landing, type Segment, segmentFor } from "./segments";

export const RINGS = {
  bull: 14,
  outerBull: 30,
  trebleIn: 100,
  trebleOut: 130,
  doubleIn: 170,
  doubleOut: 200,
  numbers: 220,
};
export const BOARD_RADIUS = 232;
export const SEGMENT_DEGREES = 18;

export function polar(radius: number, degrees: number): [number, number] {
  const t = (degrees * Math.PI) / 180;
  return [radius * Math.sin(t), -radius * Math.cos(t)];
}

export function hitTest(x: number, y: number): Landing {
  const r = Math.hypot(x, y);
  if (r <= RINGS.bull) return { segment: "Bull", half: null };
  if (r <= RINGS.outerBull) return { segment: "25", half: null };
  if (r > RINGS.doubleOut) return { segment: "Miss", half: null };
  const angle = ((Math.atan2(x, -y) * 180) / Math.PI + 360 + SEGMENT_DEGREES / 2) % 360;
  const number = BOARD_ORDER[Math.floor(angle / SEGMENT_DEGREES)] ?? 20;
  if (r > RINGS.doubleIn) return { segment: segmentFor(number, 2), half: null };
  if (r > RINGS.trebleIn && r <= RINGS.trebleOut) return { segment: segmentFor(number, 3), half: null };
  return { segment: segmentFor(number, 1), half: r > RINGS.trebleOut ? "outer" : "inner" };
}

export function landingAt(x: number, y: number, width: number, height: number): Landing {
  const scale = (2 * BOARD_RADIUS) / Math.min(width, height);
  return hitTest((x - width / 2) * scale, (y - height / 2) * scale);
}

export function ringBands(multiplier: 1 | 2 | 3): [number, number][] {
  if (multiplier === 3) return [[RINGS.trebleIn, RINGS.trebleOut]];
  if (multiplier === 2) return [[RINGS.doubleIn, RINGS.doubleOut]];
  return [
    [RINGS.outerBull, RINGS.trebleIn],
    [RINGS.trebleOut, RINGS.doubleIn],
  ];
}

export const FIELDS: readonly Landing[] = [
  ...BOARD_ORDER.flatMap((n): Landing[] => [
    ...HALVES.map((half) => ({ segment: segmentFor(n, 1), half })),
    { segment: segmentFor(n, 3), half: null },
    { segment: segmentFor(n, 2), half: null },
  ]),
  { segment: "25", half: null },
  { segment: "Bull", half: null },
];

export function segmentCenter(segment: Segment): [number, number] {
  const { number, multiplier } = info(segment);
  if (number === 0 || segment === "Bull") return [0, 0];
  if (number === 25) return [0, -(RINGS.bull + RINGS.outerBull) / 2];
  if (multiplier === 0) return [0, 0];
  const [inner, outer] = ringBands(multiplier).at(-1) ?? [0, 0];
  return polar((inner + outer) / 2, BOARD_ORDER.indexOf(number) * SEGMENT_DEGREES);
}
