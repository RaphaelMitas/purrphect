import { expect, it } from "vitest";
import { nextLife } from "./actions";
import { fromLog10 } from "./big";
import { config } from "./config";
import { latestNews } from "./news";
import type { GameState } from "./state";
import { change, gameWith } from "./testing/gameWith";

it("announces a new universe again after another life was chosen instead", () => {
  const far = (state: GameState, digits: number) =>
    change(
      state,
      { treatsThisLife: fromLog10(digits), secondsThisLife: 5000 },
      { treatsThisUniverse: fromLog10(digits) },
    );
  const { firstStarDigits } = config.universe;
  const ready = far(gameWith({}, { livesFinished: 3 }), firstStarDigits + 1);
  const readyAgain = far(nextLife(ready), firstStarDigits + 3);
  const [first, second] = [ready, readyAgain].map(latestNews.mimi);
  expect(first).toContain("universe");
  expect(second).toContain("universe");
  expect(second).not.toBe(first);
});
