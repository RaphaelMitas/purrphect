import { expect } from "vitest";

export function expectBetween(value: number | undefined, low: number, high: number) {
  expect(value).toBeGreaterThanOrEqual(low);
  expect(value).toBeLessThanOrEqual(high);
}
