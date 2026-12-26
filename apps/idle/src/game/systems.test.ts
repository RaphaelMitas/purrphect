import { expect, it } from "vitest";
import { evolve, newUniverse, nextLife } from "./actions";
import { big, fromLog10 } from "./big";
import { config } from "./config";
import { type GameState, newGame } from "./state";
import { albumOpen, buysAlone, demandsOpen, newUniverseOpen, nextLifeOpen, tricksOpen } from "./systems";
import { change, lifeWorth } from "./testing/gameWith";

const openIn = (state: GameState) =>
  Object.entries({ demandsOpen, albumOpen, nextLifeOpen, buysAlone, tricksOpen, newUniverseOpen })
    .filter(([, opens]) => opens(state))
    .map(([name]) => name);

it("opens one system after the other and never closes one again", () => {
  const evolved = evolve(lifeWorth(big(2e5)), "wild");
  const adult = change(evolved, { form: "firemane" });
  const grown = lifeWorth(big(1e15), { form: "scruff" }, { livesAsForm: evolved.forever.livesAsForm });
  const second = nextLife(grown);
  const starry = fromLog10(config.universe.firstStarDigits);
  const late = change(second, {}, { treatsThisUniverse: fromLog10(config.universe.firstStarDigits - 2) });
  const ready = change(late, { treatsThisLife: starry, secondsThisLife: config.nextLife.minSeconds });

  expect(openIn(newGame(0, 1))).toEqual([]);
  expect(openIn(lifeWorth(big(config.demand.cost)))).toEqual(["demandsOpen"]);
  expect(openIn(evolved)).toEqual(["demandsOpen", "albumOpen"]);
  for (const state of [adult, grown]) expect(openIn(state)).toEqual(["demandsOpen", "albumOpen", "nextLifeOpen"]);
  expect(openIn(second)).toEqual(["demandsOpen", "albumOpen", "nextLifeOpen", "buysAlone", "tricksOpen"]);
  for (const state of [late, newUniverse(ready)]) expect(openIn(state)).toHaveLength(6);
});
