import { expect, it } from "vitest";
import type { Rarity } from "@/game/config";
import { type Area, arrange, CARD, isCramped } from "./layout";

const SCREENS: Record<string, Area & { density: number }> = {
  "iPhone 17": { width: 402, height: 874, top: 62, bottom: 34, density: 3 },
  "iPhone SE": { width: 375, height: 667, top: 20, bottom: 0, density: 2 },
  "Pixel 7": { width: 411, height: 914, top: 40, bottom: 24, density: 2.625 },
  "iPad upright": { width: 1024, height: 1366, top: 24, bottom: 20, density: 2 },
  "iPad on its side": { width: 1366, height: 1024, top: 24, bottom: 20, density: 2 },
  "small iPad on its side": { width: 1194, height: 834, top: 24, bottom: 20, density: 2 },
  "half an iPad": { width: 507, height: 1024, top: 24, bottom: 20, density: 2 },
};

const cases = Object.entries(SCREENS).flatMap(([name, area]) =>
  [0, 1, 2, 3, 6, 9].flatMap((count) => [1, 1.5].map((text) => ({ name, area, count, text }))),
);

it.each(cases)("fits $count cards on $name with text at $text", ({ area, count, text }) => {
  const rarities = Array.from({ length: count }, (_, i): Rarity => (i === count - 1 ? "legendary" : "common"));
  const cramped = isCramped(area, text, rarities, count > 3);
  const usual = cramped && count > 3 ? 26 : 72;
  const hero = cramped ? 50 : 120;
  const heights = Array.from({ length: count }, (_, i) => (count === 3 && i === 2 ? hero : usual) * text);
  const foot = (cramped ? 30 : 90) * text;
  const { cards, labels, footTop } = arrange(area, heights, foot, area.density, rarities);
  const boxes = cards.map(({ x, y, points }, i) => ({
    left: x - (CARD.width * points) / 2,
    right: x + (CARD.width * points) / 2,
    top: y - CARD.height * points,
    bottom: (labels[i]?.top ?? 0) + (heights[i] ?? 0),
  }));
  for (const [i, box] of boxes.entries()) {
    expect(cards[i]?.points).toBeGreaterThanOrEqual(1);
    expect((cards[i]?.points ?? 0) * area.density).toBeCloseTo(Math.round((cards[i]?.points ?? 0) * area.density), 6);
    expect(box.left).toBeGreaterThanOrEqual(0);
    expect(box.right).toBeLessThanOrEqual(area.width);
    expect(box.top).toBeGreaterThanOrEqual(area.top);
    expect(box.bottom).toBeLessThanOrEqual(footTop + 1);
    for (const other of boxes.slice(i + 1)) {
      const apart = other.left >= box.right || other.right <= box.left || other.top >= box.bottom;
      expect(apart).toBe(true);
    }
  }
});

it("leaves the golden light of a legendary room beside the other cards on a wide screen", () => {
  const area = { width: 1366, height: 1024, top: 24, bottom: 20, density: 2 };
  const [, second, third] = arrange(area, [72, 72, 120], 90, area.density, ["common", "rare", "legendary"]).cards;
  const lightWidth = 106;
  expect((third?.x ?? 0) - (second?.x ?? 0)).toBeGreaterThan(((CARD.width + lightWidth) / 2) * (third?.points ?? 0));
});
