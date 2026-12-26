import { expect, it } from "vitest";
import { pathIds } from "@/game/config";
import { gameWith } from "@/game/testing/gameWith";
import { en } from "@/i18n/en";
import { whatPathGives } from "./pathWords";

it.each([
  [null, ["125%", "3 times", "from ×3 to ×5", "87.5%"]],
  ["cosy", ["38.4%", "3 times", "from ×3 to ×5", "87.5%"]],
  ["wild", ["125%", "1.5 times", "from ×4 to ×5", "87.5%"]],
  ["mystic", ["125%", "3 times", "from ×3 to ×5", "43.7%"]],
] as const)("counts what each path adds to what Old Habits kept of %s", (oldPath, promised) => {
  const state = gameWith({ tricks: ["oldHabits"], oldPath });
  const words = pathIds.map((path) => whatPathGives(state, path, en)).join(" ");
  for (const number of promised) expect(words).toContain(number);
});
