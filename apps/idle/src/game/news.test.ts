import { expect, it } from "vitest";
import { nextLife } from "./actions";
import { fromLog10 } from "./big";
import { latestNews } from "./news";
import { type GameState, newGame } from "./state";

it("announces a new universe again after another life was chosen instead", () => {
  const far = (state: GameState, digits: number): GameState => ({
    ...state,
    treatsThisLife: fromLog10(digits),
    treatsThisUniverse: fromLog10(digits),
    secondsThisLife: 5000,
  });
  const ready = far({ ...newGame(0), livesFinished: 3 }, 21);
  const readyAgain = far(nextLife(ready), 23);
  const [first, second] = [ready, readyAgain].map(latestNews.mimi);
  expect(first).toContain("universe");
  expect(second).toContain("universe");
  expect(second).not.toBe(first);
});
