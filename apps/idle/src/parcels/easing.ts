export function between(time: number, from: number, ms: number): number {
  "worklet";
  return Math.max(0, Math.min(1, (time - from) / ms));
}

export function outCubic(p: number): number {
  "worklet";
  return 1 - (1 - p) ** 3;
}

export function outBack(p: number): number {
  "worklet";
  return 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2;
}

export function bump(p: number): number {
  "worklet";
  return Math.sin(p * Math.PI);
}
