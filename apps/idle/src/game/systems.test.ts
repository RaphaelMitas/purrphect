import { expect, it } from "vitest";
import { evolve, newUniverse, nextLife } from "./actions";
import { type Big, big, fromLog10 } from "./big";
import { config } from "./config";
import { newGame } from "./state";
import { albumOpen, buysAlone, newUniverseOpen, nextLifeOpen } from "./systems";
import { demandsOpen } from "./view";

const worth = (treats: Big) => ({
  ...newGame(0),
  treats,
  treatsThisLife: treats,
  treatsThisUniverse: treats,
  treatsEver: treats,
});

const openIn = (state: ReturnType<typeof newGame>) =>
  Object.entries({ demandsOpen, albumOpen, nextLifeOpen, buysAlone, newUniverseOpen })
    .filter(([, opens]) => opens(state))
    .map(([name]) => name);

it("opens one system after the other and never closes one again", () => {
  const evolved = evolve(worth(big(2e5)), "wild");
  const grown = { ...evolved, ...worth(big(1e15)), form: evolved.form, livesAsForm: evolved.livesAsForm };
  const second = nextLife(grown);
  const late = { ...second, treatsThisUniverse: fromLog10(config.universe.firstStarDigits) };
  const ready = { ...late, treatsThisLife: late.treatsThisUniverse, secondsThisLife: config.nextLife.minSeconds };

  expect(openIn(newGame(0))).toEqual([]);
  expect(openIn(worth(big(config.demand.cost)))).toEqual(["demandsOpen"]);
  expect(openIn(evolved)).toEqual(["demandsOpen", "albumOpen"]);
  expect(openIn(grown)).toEqual(["demandsOpen", "albumOpen", "nextLifeOpen"]);
  expect(openIn(second)).toEqual(["demandsOpen", "albumOpen", "nextLifeOpen", "buysAlone"]);
  for (const state of [late, newUniverse(ready)]) expect(openIn(state)).toHaveLength(5);
});
