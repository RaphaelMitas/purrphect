import { record } from "./fields";
import { newGame } from "./state";

export function withNewFields(saved: unknown, seed: number) {
  const { life, forever } = record(saved);
  const fresh = newGame(0, seed);
  return { life: { ...fresh.life, ...record(life) }, forever: { ...fresh.forever, ...record(forever) } };
}
