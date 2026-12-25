import { describe, expect, it } from "vitest";
import { big, fromLog10 } from "./big";
import { formatBig } from "./format";

describe("formatBig", () => {
  it.each([
    [0, "0"],
    [7.9, "7"],
    [999.99, "999"],
    [1000, "1K"],
    [1234, "1.23K"],
    [12_345, "12.3K"],
    [999_999, "999K"],
    [1.5e6, "1.5M"],
    [2e9, "2B"],
    [3.21e12, "3.21T"],
    [1e15, "1aa"],
    [1e18, "1ab"],
    [1e93, "1ba"],
  ])("writes %d as %s", (value, text) => {
    expect(formatBig(big(value), "en")).toBe(text);
  });

  it("uses letter pairs up to zz, then scientific notation", () => {
    expect(formatBig({ m: 4.5, e: 2042 }, "en")).toBe("450zz");
    expect(formatBig({ m: 4.56, e: 2043 }, "en")).toBe("4.5e2043");
    expect(formatBig({ m: 4.56, e: 12_345 }, "en")).toBe("e12.3K");
  });

  it("uses the decimal separator of the language", () => {
    expect(formatBig(big(1234), "de")).toBe("1,23K");
    expect(formatBig(big(1234), "fr")).toBe("1,23K");
  });

  it("never needs more than six digits", () => {
    for (let digits = 0; digits < 1e6; digits = digits * 1.07 + 0.37)
      expect(formatBig(fromLog10(digits), "en").replace(/\D/g, "").length).toBeLessThanOrEqual(6);
  });
});
