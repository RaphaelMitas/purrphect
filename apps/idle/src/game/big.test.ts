import { describe, expect, it } from "vitest";
import { add, big, div, floor, fromLog10, gte, log10, mul, sub, toNumber, ZERO } from "./big";

describe("big", () => {
  it("agrees with plain numbers where those are exact", () => {
    for (const [a, b] of [
      [3, 4],
      [0.2, 0.1],
      [123_456, 7],
      [5e-5, 2e9],
      [999_999, 1],
    ] as const) {
      expect(toNumber(add(big(a), big(b)))).toBeCloseTo(a + b, 6);
      expect(toNumber(sub(big(a), big(b)))).toBeCloseTo(a - b, 6);
      expect(toNumber(mul(big(a), big(b)))).toBeCloseTo(a * b, 5);
      expect(toNumber(div(big(a), big(b)))).toBeCloseTo(a / b, 6);
      expect(gte(big(a), big(b))).toBe(a >= b);
    }
  });

  it("keeps the mantissa between 1 and 10 at every size", () => {
    for (const value of [Number.MIN_VALUE, 1e-300, 1e-9, 9.999999999999998, 10, 99.99, 1000, Number.MAX_VALUE]) {
      const { m } = big(value);
      expect(m).toBeGreaterThanOrEqual(1);
      expect(m).toBeLessThan(10);
    }
  });

  it("goes far beyond the largest double", () => {
    const huge = fromLog10(1e8 + 0.5);
    expect(log10(mul(huge, huge))).toBeCloseTo(2e8 + 1, 5);
    expect(log10(div(huge, mul(huge, huge)))).toBeCloseTo(-1e8 - 0.5, 5);
    expect(add(huge, big(1))).toEqual(huge);
    expect(toNumber(huge)).toBe(Infinity);
  });

  it("treats zero as a normal value", () => {
    expect(add(ZERO, big(5))).toEqual(big(5));
    expect(sub(big(5), big(5))).toEqual(ZERO);
    expect(fromLog10(log10(ZERO))).toEqual(ZERO);
    expect(gte(big(1e-9), ZERO)).toBe(true);
    expect(gte(ZERO, big(1e-9))).toBe(false);
  });

  it("does not lose a whole number to rounding", () => {
    expect(floor(fromLog10(3))).toEqual(big(1000));
    expect(floor(big(2.9))).toEqual(big(2));
  });
});
