import { describe, expect, it } from "vitest";
import { type TrickId, trickIds } from "./config";
import { play } from "./testing/bot";
import { expectBetween } from "./testing/expectBetween";

const DAYS = 60;
const pairs = trickIds.flatMap((first, i) => trickIds.slice(i + 1).map((second): TrickId[] => [first, second]));

describe("a casual player", { timeout: 120_000 }, () => {
  const playWith = (tricks: TrickId[]) => play("casual", DAYS, { tricks });
  const usualStars = playWith([]).starDays.length;

  it.each(pairs)("keeps a steady pace with %s and %s, a little faster than without", (...tricks) => {
    const { starDays, visits, state } = playWith(tricks);
    const starsBetween = (from: number, to: number) => starDays.filter((day) => day >= from && day < to).length;
    expect(state.life.tricks).toHaveLength(2);
    expectBetween(starDays.length / usualStars, 0.95, 1.35);
    expectBetween(starsBetween(40, 60) / starsBetween(20, 40), 0.7, 1.5);
    expect(visits.filter(({ purchases }) => purchases === 0)).toEqual([]);
  });
});
