import { describe, expect, it } from "vitest";
import { DEFAULT_RULES, type Rules } from "./rules";
import type { Segment } from "./segments";
import { legAverage, matchAverage, replay, standings, upNext } from "./x01";

const rules = (r: Partial<Rules> = {}): Rules => ({ ...DEFAULT_RULES, firstTo: 1, ...r });
const miss3: Segment[] = ["Miss", "Miss", "Miss"];
const max: Segment[] = ["T20", "T20", "T20"];
const nineDarter: Segment[] = [...max, ...miss3, ...max, ...miss3, "T20", "T19", "D12"];

describe("x01 engine", () => {
  it("tracks remaining and rotates players after three darts", () => {
    const s = replay(rules(), 2, max);
    expect(s.remaining).toEqual([321, 501]);
    expect(s.current).toBe(1);
    expect(s.lastEvent).toEqual({ kind: "180", player: 0 });
  });

  it("busts below zero, on one, and on a non-double finish", () => {
    const start40 = rules({ start: 40 });
    expect(replay(start40, 2, ["S20", "S20"]).remaining).toEqual([40, 40]);
    expect(replay(start40, 2, ["D19", "S1"]).lastEvent).toEqual({ kind: "bust", player: 0 });
    expect(replay(start40, 2, ["T20"]).current).toBe(1);
    expect(replay(rules({ start: 40, out: "straight" }), 2, ["S20", "S20"]).winner).toBe(0);
  });

  it("scores nothing until a dart meets the in rule", () => {
    const doubleIn = rules({ in: "double" });
    const s = replay(doubleIn, 2, ["T20", "D10", "S5"]);
    expect(s.remaining).toEqual([476, 501]);
    expect(s.visits.at(-1)).toMatchObject({ scored: 25 });
    expect(replay(doubleIn, 2, ["T20", "S20", "S1"]).remaining).toEqual([501, 501]);
    expect(replay(rules({ in: "master" }), 2, ["S20", "T20"]).remaining).toEqual([441, 501]);
  });

  it("voids getting in when the same visit busts", () => {
    const s = replay(rules({ start: 40, in: "double" }), 2, ["D10", "S19", ...miss3, "S20"]);
    expect(s.remaining).toEqual([40, 40]);
  });

  it("counts a dart that gets in and checks out as a finish attempt", () => {
    const s = replay(rules({ start: 40, in: "double" }), 2, ["D20"]);
    expect(s.winner).toBe(0);
    expect(s.darts[0]?.atFinish).toBe(true);
  });

  it("wins the leg and the match on a double", () => {
    const s = replay(rules(), 2, nineDarter);
    expect(s.winner).toBe(0);
    expect(s.legs).toEqual([{ winner: 0, finished: [0] }]);
    expect(s.visits.at(-1)).toMatchObject({ checkout: true, scored: 141 });
  });

  it("rotates the starting player between legs", () => {
    const s = replay(rules({ firstTo: 2 }), 2, nineDarter);
    expect(s.winner).toBeNull();
    expect(s.leg).toBe(1);
    expect(s.legStarter).toBe(1);
    expect(s.current).toBe(1);
    expect(s.remaining).toEqual([501, 501]);
  });

  it("starts the leg average over in a new leg while the match average carries on", () => {
    const s = replay(rules({ firstTo: 2 }), 2, [...nineDarter, "S20", "S20", "S20", ...max]);
    expect([legAverage(s, 0), legAverage(s, 1)]).toEqual([180, 60]);
    expect(matchAverage(s, 0)).toBeCloseTo((681 / 12) * 3);
    expect(matchAverage(s, 1)).toBeCloseTo(20);
  });

  it("plays out places until one player is left", () => {
    const r = rules({ start: 40, finish: "places" });
    const s1 = replay(r, 3, ["D20"]);
    expect(s1.lastEvent).toEqual({ kind: "checkout", player: 0, place: 1 });
    expect(s1.current).toBe(1);
    expect(upNext(s1)).toEqual([2]);
    const s2 = replay(r, 3, ["D20", ...miss3, "D20"]);
    expect(s2.winner).toBe(0);
  });

  it("ranks a places leg by who got out first, not by average", () => {
    const r = rules({ start: 40, finish: "places" });
    const open: Segment[] = ["D20", ...miss3, "S20", "S10", "Miss", ...miss3, "S8", "Miss", "Miss"];
    const s = replay(r, 3, [...open, "D20"]);
    expect(matchAverage(s, 1)).toBeLessThan(matchAverage(s, 2));
    expect(standings(s)).toEqual([0, 1, 2]);
    expect(standings(replay(r, 3, open))).toEqual([0, 2, 1]);
  });

  it("adds up the places of every leg when legs won are level", () => {
    const r = rules({ start: 40, finish: "places", firstTo: 2 });
    const s = replay(r, 3, ["D20", "D20", ...miss3, "D20", ...miss3, ...miss3, "D20"]);
    expect(s.legsWon).toEqual([1, 0, 1]);
    expect(matchAverage(s, 0)).toBeLessThan(matchAverage(s, 2));
    expect(standings(s)).toEqual([0, 2, 1]);
  });

  it("gives nobody the leg when the round limit hits before anyone checks out", () => {
    const r = rules({ firstTo: 1, maxRounds: 1 });
    expect(replay(r, 2, ["S20", "Miss", "Miss"]).legs).toHaveLength(0);
    const s = replay(r, 2, ["S20", "Miss", "Miss", "S20", "S20", "S20"]);
    expect(s.lastEvent).toEqual({ kind: "roundLimit" });
    expect(s.legs).toEqual([{ winner: null, finished: [] }]);
    expect(s.legsWon).toEqual([0, 0]);
    expect(s.winner).toBeNull();
    expect(s.remaining).toEqual([501, 501]);
    expect(s.current).toBe(1);
  });

  it("gives a places leg cut off by the round limit to the first player out", () => {
    const r = rules({ start: 40, finish: "places", maxRounds: 1 });
    const s = replay(r, 3, ["D20", ...miss3, "S20", "Miss", "Miss"]);
    expect(s.legs).toEqual([{ winner: 0, finished: [0] }]);
    expect(s.lastEvent).toEqual({ kind: "match", player: 0 });
  });

  it("ignores darts after the match is won", () => {
    const s = replay(rules({ start: 40 }), 2, ["D20", "T20"]);
    expect(s.darts).toHaveLength(1);
  });
});
