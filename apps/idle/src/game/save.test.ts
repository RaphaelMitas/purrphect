import { describe, expect, it } from "vitest";
import { big, fromLog10 } from "./big";
import { config } from "./config";
import { decode, encode } from "./save";
import { type Forever, type GameState, type Life, newGame } from "./state";
import { change } from "./testing/gameWith";
import { saveOfVersion1 } from "./testing/saveOfVersion1";
import { zoomiesLength } from "./view";

const played = change(
  newGame(1_800_000_000_000, 77),
  {
    treats: fromLog10(5432.1),
    followers: { mouse: 12_000, pigeon: 9, raccoon: 8, human: 7, dog: 6, rabbit: 5 },
    form: "comet",
    evolvedAtSeconds: [0, 61.5],
    purr: 41,
    zoomiesSeconds: 3.7,
  },
  {
    treatsEver: fromLog10(5433),
    stars: 900,
    goalDigits: [6.5, 9.25, 12],
    finds: { "mouse/cork": 3, "from a later version": 2 },
  },
);

const tampered = (changes: object) => {
  const envelope = JSON.parse(encode(played));
  return JSON.stringify({ ...envelope, ...changes });
};

describe("save", () => {
  it("brings back exactly what was saved", () => {
    expect(decode(encode(played), 1)).toEqual({ status: "ok", state: played });
  });

  it("does not store anything that is not part of the game state", () => {
    expect(encode({ ...played, ...{ permanent: 2 } })).toBe(encode(played));
  });

  it.each([
    ["empty text", ""],
    ["other JSON", "[1, 2]"],
    ["a cut off file", encode(played).slice(0, -20)],
    ["a changed body", tampered({ body: JSON.stringify(change(played, {}, { stars: 901 })) })],
    ["a missing version", tampered({ version: undefined })],
    ["version zero", tampered({ version: 0 })],
  ])("reports %s as damaged", (_, text) => {
    expect(decode(text, 1)).toEqual({ status: "damaged" });
  });

  it("reports a newer version separately, whatever it contains", () => {
    expect(decode(JSON.stringify({ version: 7, somethingNew: true }), 1)).toEqual({ status: "newer" });
  });

  it.each<[string, Partial<Life>, Partial<Forever>?]>([
    ["NaN treats", { treats: { m: Number.NaN, e: 0 } }],
    ["infinite treats", { treats: { m: 1, e: Infinity } }],
    ["negative treats", { treats: big(-5) }],
    ["an unnormalised amount", { treats: { m: 5e9, e: 0 } }],
    ["an absurd exponent", { treats: { m: 1, e: 1e300 } }],
    ["half a demand", { demands: 0.5 }],
    ["a date beyond the calendar", {}, { seenAt: 1e300 }],
  ])("refuses to write %s", (_, life, forever) => {
    expect(() => encode(change(played, life, forever))).toThrow();
  });

  it("reports an impossible value as damaged even when the checksum fits", () => {
    expect(decode(saveOfVersion1, 1, [() => change(played, {}, { stars: -1 })])).toEqual({ status: "damaged" });
  });

  it("keeps a save whose meters are fuller than the current limits", () => {
    const overfull = change(played, { purr: 1e6, zoomiesSeconds: 1e6 }, { petsAllowed: 1e6 });
    const limited = change(
      played,
      { purr: config.zoomies.purrNeeded, zoomiesSeconds: zoomiesLength(played) },
      { petsAllowed: config.petting.maxPerSecond },
    );
    expect(decode(encode(overfull), 1)).toEqual({ status: "ok", state: limited });
  });

  it("keeps Tricks it does not know and gives back the ranks when more were spent than earned", () => {
    const { livesAsForm } = played.forever;
    const tricks = (learned: string[], comet: number) =>
      change(played, {}, { learned, worn: ["sunbeam"], livesAsForm: { ...livesAsForm, comet } });
    const afterLoading = (state: GameState) => decode(encode(state), 1);
    const affordable = tricks(["from a later version", "sunbeam"], 15);
    expect(afterLoading(affordable)).toEqual({ status: "ok", state: affordable });
    expect(afterLoading(tricks(["from a later version", "sunbeam"], 5))).toMatchObject({
      status: "ok",
      state: { forever: { learned: ["from a later version"], worn: [] } },
    });
  });

  it("runs every migration an old save has missed", () => {
    const steps = [
      (saved: unknown) => ({ ...change(played, { purr: 1 }), old: saved }),
      (saved: unknown) => ({ ...change(played, {}, { stars: 2 }), old: saved }),
    ];
    expect(decode(saveOfVersion1, 1, steps)).toEqual({ status: "ok", state: change(played, {}, { stars: 2 }) });
    expect(decode(saveOfVersion1, 1, steps.slice(0, 1))).toEqual({ status: "ok", state: change(played, { purr: 1 }) });
  });
});
