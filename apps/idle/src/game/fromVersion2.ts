import { record } from "./fields";
import { newGame } from "./state";

export function fromVersion2(saved: unknown, seed: number) {
  const { life, forever } = record(saved);
  return { life, forever: { ...newGame(0, seed).forever, ...record(forever) } };
}
