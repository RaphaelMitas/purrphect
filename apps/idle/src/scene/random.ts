export function random(owner: { seed: number }, from = 0, to = 1): number {
  "worklet";
  owner.seed = (owner.seed * 16807) % 2147483647;
  return from + (owner.seed / 2147483647) * (to - from);
}
