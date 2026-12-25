import { expect, it } from "vitest";
import { en } from "./en";
import { timeAway } from "./timeAway";

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

it.each([
  [5 * MINUTE, "5 min"],
  [3 * HOUR, "3 h"],
  [3 * HOUR + 20 * MINUTE, "3 h 20 min"],
  [2 * DAY + 20 * MINUTE, "2 d"],
  [2 * DAY + 3 * HOUR, "2 d 3 h"],
])("says %i seconds without a zero part", (seconds, said) => {
  expect(timeAway(seconds, en.away.units)).toBe(said);
});
