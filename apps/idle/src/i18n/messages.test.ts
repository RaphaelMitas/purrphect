import { expect, it } from "vitest";
import { de } from "./de";
import { en } from "./en";
import { fr } from "./fr";

it.each([de, fr])("has as many demands as English ($locale)", ({ demand }) => {
  expect(demand.list).toHaveLength(en.demand.list.length);
});

it.each([en, de, fr])("repeats a demand as a sentence ($locale)", ({ demand }) => {
  expect(demand.again(demand.list[0] ?? "")).not.toContain("undefined");
});
