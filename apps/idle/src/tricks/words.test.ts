import { expect, it } from "vitest";
import { type TrickId, trickIds } from "@/game/config";
import { change, followers, gameWith } from "@/game/testing/gameWith";
import { de } from "@/i18n/de";
import { en } from "@/i18n/en";
import { fr } from "@/i18n/fr";
import { effectOf, howItStands, whatItDoes } from "./words";

const team = gameWith({ followers: followers({ mouse: 1 }) }, { favourite: "mouse" });

it.each([
  [en, "×0.75"],
  [de, "×0,75"],
  [fr, "×0,75"],
])("says in every language what each Trick does, without rounding the others away", (t, others) => {
  const promised: Record<TrickId, string[]> = {
    sunbeam: ["10", "×2"],
    kneading: ["×2"],
    longLunch: ["7"],
    impulseBuyer: ["2"],
    favourite: ["×3", others],
    oldHabits: ["50"],
  };
  for (const trick of trickIds)
    for (const number of promised[trick]) expect(whatItDoes(team, trick, t)).toContain(number);
  expect(effectOf(team, "mouse", t)).toContain("×3");
  expect(effectOf(team, "dog", t)).toContain(others);
});

it("tells when the sun comes, and only while the Sunbeam is worn", () => {
  const worn = change(team, { tricks: ["sunbeam"], secondsWithoutPet: 3.2 });
  expect(howItStands(team, "sunbeam", en)).toBeNull();
  expect(howItStands(worn, "sunbeam", en)).toContain("7 s");
  expect(howItStands(change(worn, { secondsWithoutPet: 10 }), "sunbeam", en)).toBe(en.tricks.sunbeam.on);
});

it("keeps the path she remembers now apart from the one she would remember next", () => {
  const wild = change(team, { form: "scruff", oldPath: "cosy" });
  expect(howItStands(wild, "oldHabits", en)).toBe(en.tricks.habits.willRemember("Wild"));
  expect(howItStands(change(wild, { tricks: ["oldHabits"] }), "oldHabits", en)).toBe(
    en.tricks.habits.remembers("Cosy"),
  );
});
