import { expect, it } from "vitest";
import { followers, gameWith } from "@/game/testing/gameWith";
import { almostPairedWith } from "./roles";

it.each([
  [19, 40, null],
  [20, 19, null],
  [20, 20, "raccoon"],
  [24, 60, "raccoon"],
  [25, 24, null],
])("a human at level %i and a raccoon at level %i: the human's row points to %s", (human, raccoon, partner) => {
  expect(almostPairedWith(gameWith({ followers: followers({ human, raccoon }) }), "human")).toBe(partner);
});
