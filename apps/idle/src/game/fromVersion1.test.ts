import { describe, expect, it } from "vitest";
import { evolve, newUniverse, nextLife } from "./actions";
import { fromLog10 } from "./big";
import type { FormId } from "./config";
import { fromVersion1 } from "./fromVersion1";
import { fromVersion2 } from "./fromVersion2";
import { decode } from "./save";
import type { GameState } from "./state";
import { saveOfVersion1 } from "./testing/saveOfVersion1";
import { canEvolve, evolutionGoal, newUniverseGain, strengthDigits } from "./view";

const before = JSON.parse(JSON.parse(saveOfVersion1).body);

function opened(changes: object = {}): GameState {
  const decoded = decode(saveOfVersion1, 1, [() => fromVersion1({ ...before, ...changes }), fromVersion2]);
  if (decoded.status !== "ok") throw new Error(decoded.status);
  return decoded.state;
}

const earned = (digits: number) => ({ treatsThisLife: fromLog10(digits), treatsThisUniverse: fromLog10(digits + 1) });

describe("a save of version 1", () => {
  it("opens with everything the player had", () => {
    expect(decode(saveOfVersion1, 1)).toEqual({ status: "ok", state: opened() });
    const { life, forever } = opened();
    expect({ ...life, ...forever }).toMatchObject(before);
    expect(life).toMatchObject({ strengthAtBirth: strengthDigits(opened()), evolvedAtSeconds: [0, 0, 0] });
    expect(life.strengthAtBirth).toBeGreaterThan(1);
  });

  it("goes on into the next life", () => {
    const { forever } = nextLife(opened({ secondsThisLife: 1200, ...earned(24) }));
    expect(forever).toMatchObject({ livesFinished: before.livesFinished + 1, stars: before.stars });
  });

  it.each<[string, number, FormId, object]>([
    ["the first form", 5.1, "kitten", { livesFinished: 0, stars: 0, purrPower: { m: 0, e: 0 } }],
    ["all three forms", 13.4, "kitten", { livesFinished: 0, stars: 0, purrPower: { m: 0, e: 0 } }],
    ["the third form of a second life", 9.2, "lynx", { livesFinished: 1, stars: 0, purrPower: { m: 2, e: 1 } }],
    ["the third form of a late life", 40, "lynx", {}],
  ])("keeps %s waiting that was waiting before", (_, digits, form, changes) => {
    const waiting = opened({ ...changes, ...earned(digits), form });
    expect(canEvolve(waiting)).toBe(true);
    const grown = [1, 2, 3].reduce((state) => evolve(state, "wild"), waiting);
    if (digits > 6) expect(evolutionGoal(grown)).toBeNull();
  });

  it.each([
    ["first", 5, { livesFinished: 0, purrPower: { m: 0, e: 0 } }],
    ["second", 4.3, { livesFinished: 1, purrPower: { m: 2, e: 1 } }],
  ])("promises no form that was still out of reach in a %s life", (_, digits, changes) => {
    expect(canEvolve(opened({ ...changes, stars: 0, form: "kitten", ...earned(digits) }))).toBe(false);
  });

  it.each([
    [0, 20.5, 1],
    [1, 26.1, 1],
    [1, 33, 2],
    [1, 25.9, 0],
  ])("with %i stars and 1e%d treats keeps the waiting stars", (stars, digits, waiting) => {
    const saved = { stars, ...earned(digits), secondsThisLife: 1200 };
    const state = opened(saved);
    expect(newUniverseGain(state)).toBe(waiting);
    expect(newUniverse(state).forever.stars).toBe(stars + waiting);
    expect(state.forever).toMatchObject({
      treatsThisUniverse: saved.treatsThisUniverse,
      treatsEver: before.treatsEver,
    });
  });
});
