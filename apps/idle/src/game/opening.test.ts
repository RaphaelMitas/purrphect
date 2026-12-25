import { describe, expect, it } from "vitest";
import { log10 } from "./big";
import { pathIds } from "./config";
import { openingMinutes } from "./testing/bot";

describe.each([1.5, 2, 3, 5])("the first ten minutes at %d pets a second", (petsPerSecond) => {
  it.each(pathIds)("never leave a %s player waiting", (path) => {
    const { moments } = openingMinutes(12, petsPerSecond, path);
    const at = (name: string) => moments.find((moment) => moment.name.startsWith(name))?.at ?? Infinity;
    const firstForm = moments.find(({ name }) => ["loaf", "scruff", "oracle"].includes(name))?.at ?? Infinity;
    const gaps = moments.map((moment, i) => (moment.at <= 600 ? (moments[i + 1]?.at ?? Infinity) - moment.at : 0));

    expect(at("mouse")).toBeLessThan(petsPerSecond < 2 ? 14 : 11);
    expect(at("mouse 10")).toBeLessThan(60);
    expect(at("pigeon")).toBeLessThan(150);
    expect(firstForm).toBeGreaterThan(120);
    expect(firstForm).toBeLessThan(300);
    expect(Math.max(...gaps)).toBeLessThan(60);
  });
});

it("petting alone is no shortcut", () => {
  const { state } = openingMinutes(60, 3, "wild", false);
  expect(log10(state.forever.treatsEver)).toBeLessThan(4.5);
  expect(state.life.form).toBe("kitten");
});
