import { describe, expect, it } from "vitest";
import { DEFAULT_RULES, type Rules } from "./rules";
import type { Half, Segment } from "./segments";
import {
  allLegs,
  average,
  collectedDoubles,
  dartsLanded,
  finishing,
  form,
  groupEvenings,
  heatOf,
  legsWith,
  moments,
  mostLegs,
  type PlayedMatch,
  recentEvenings,
  scoring,
  scoringTurns,
  shortestLegs,
  splitAtMatch,
  turnBands,
  turnsOf,
  winningDarts,
} from "./stats";
import { matchAverage, replay } from "./x01";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const miss3: Segment[] = ["Miss", "Miss", "Miss"];
const max: Segment[] = ["T20", "T20", "T20"];
const nineDarter: Segment[] = [...max, ...miss3, ...max, ...miss3, "T20", "T19", "D12"];

let made = 0;
const match = (segments: Segment[], rules: Partial<Rules> = {}, finishedAt = 0, playerIds = ["ruffy", "lou"]) =>
  ({
    id: `m${made++}`,
    rules: { ...DEFAULT_RULES, firstTo: 1, ...rules },
    playerIds,
    darts: segments.map((segment) => ({ segment, half: null })),
    finishedAt,
  }) satisfies PlayedMatch;

const turns = (matches: PlayedMatch[], id = "ruffy") => turnsOf(groupEvenings(matches), id);

describe("evenings", () => {
  it("keeps matches together until five hours pass without one", () => {
    const evenings = groupEvenings([9, 0, 4].map((h) => match(nineDarter, {}, h * HOUR)));
    expect(evenings.map((e) => [e.at / HOUR, e.legs.length])).toEqual([[0, 3]]);
    expect(groupEvenings([match(nineDarter), match(nineDarter, {}, 6 * HOUR)])).toHaveLength(2);
  });

  it("counts the turns of a game ended early, but not its open leg", () => {
    const [evening] = groupEvenings([match([...max, ...miss3, "T20"])]);
    expect(evening?.legs).toEqual([]);
    expect(evening?.openLegs).toHaveLength(1);
    expect(turns([match([...max, ...miss3, "T20"])])).toHaveLength(1);
  });

  it("gives a leg cut off by the round limit to nobody", () => {
    const [evening] = groupEvenings([match([...max, ...miss3], { maxRounds: 1 })]);
    expect(evening?.legs.map((l) => l.winnerId)).toEqual([null]);
    expect(mostLegs(evening?.legs ?? [])).toEqual({ won: 0, playerIds: [] });
  });

  it("shows the winner's darts even when others played on", () => {
    const places = match(["D20", ...miss3, ...miss3, "S2", "D19"], { start: 40, finish: "places" }, 0, ["a", "b", "c"]);
    const nobody = match([...max, ...miss3], { maxRounds: 1 });
    const legs = groupEvenings([places, nobody]).flatMap((e) => e.legs);
    expect(legs.map(winningDarts)).toEqual([["D20"], []]);
  });

  it("looks at each player's own last ten", () => {
    const matches = Array.from({ length: 12 }, (_, i) =>
      match(nineDarter, {}, i * DAY, i < 11 ? ["ruffy", "lou"] : ["lou", "mia"]),
    );
    const evenings = groupEvenings(matches);
    expect(recentEvenings(evenings, "ruffy").map((e) => e.at / DAY)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(legsWith(evenings, "ruffy", "lou")).toHaveLength(11);
  });
});

describe("numbers", () => {
  it("averages like the match screen and charges a bust as three darts", () => {
    const busted = match([...max, ...miss3, ...max, ...miss3, "T20", "T19", "S20", ...miss3, "T20"]);
    expect(turns([busted]).at(-1)).toMatchObject({ bust: true, scored: 0, charged: 3 });
    expect(average(turns([busted]))).toBeCloseTo(
      matchAverage(
        replay(busted.rules, 2, [...max, ...miss3, ...max, ...miss3, "T20", "T19", "S20", ...miss3, "T20"]),
        0,
      ),
    );
  });

  it("scores only turns that start above 170, and only with a straight in", () => {
    expect(scoringTurns(turns([match(nineDarter)])).map((turn) => turn.before)).toEqual([501, 321]);
    expect(scoringTurns(turns([match(nineDarter, { in: "double" })]))).toEqual([]);
    expect(scoring(turns([match(nineDarter)]))).toBeNull();
    expect(scoring(turns([match(nineDarter)]), 6)).toBe(180);
  });

  it("counts a turn as a shot at the double once, and only when it was one", () => {
    const shots = (start: number, darts: Segment[]) => finishing(turns([match(darts, { start })]));
    expect(shots(40, ["Miss", "Miss", "D20"])).toEqual({ shots: 1, hits: 1 });
    expect(shots(40, miss3)).toEqual({ shots: 1, hits: 0 });
    expect(shots(50, ["S10", "Miss", "Miss"])).toEqual({ shots: 1, hits: 0 });
    expect(shots(50, ["S1", "Miss", "Miss"])).toEqual({ shots: 0, hits: 0 });
    expect(shots(50, ["Bull"])).toEqual({ shots: 1, hits: 1 });
    expect(finishing(turns([match(["D20"], { start: 40, out: "straight" })]))).toEqual({ shots: 0, hits: 0 });
  });

  it("counts every dart where it landed, busts and misses included", () => {
    const busted = match([...max, ...miss3, ...max, ...miss3, "T20", "T19", "S20"]);
    const counts = (id: string) =>
      [...dartsLanded(turns([busted], id))].map(([segment, { total }]) => [segment, total]);
    expect(counts("ruffy")).toEqual([
      ["T20", 7],
      ["T19", 1],
      ["S20", 1],
    ]);
    expect(counts("lou")).toEqual([["Miss", 6]]);
  });

  it("tells the halves of a single apart, and shares out the darts without one", () => {
    const lands = (half: Half | null) => ({ segment: "S20" as const, half });
    const played = {
      ...match([]),
      darts: [...miss3.map((segment) => ({ segment, half: null })), lands("outer"), lands("outer"), lands("inner")],
    };
    const old = match([...miss3, "S20", "S20", "Miss"]);
    const landed = dartsLanded(turns([played, old], "lou"));
    expect(landed.get("S20")).toEqual({ total: 5, inner: 1, outer: 2 });
    expect([heatOf(landed, lands("inner")), heatOf(landed, lands("outer"))]).toEqual([2, 3]);
  });

  it("puts every turn in one band", () => {
    expect(turnBands(turns([match(nineDarter)]))).toEqual([0, 0, 0, 0, 0, 3]);
  });

  it("collects the doubles that ended a leg, for everyone who got out", () => {
    const places = match([...miss3, "D20", "S2", "D19"], { start: 40, finish: "places" }, 0, ["ruffy", "lou", "mia"]);
    const bull = match(["Bull"], { start: 50 });
    const straight = match(["S20"], { start: 20, out: "straight" });
    expect([...collectedDoubles(turns([places, bull, straight])).keys()]).toEqual(["Bull"]);
    expect([...collectedDoubles(turns([places], "lou")).keys()]).toEqual(["D20"]);
    expect([...collectedDoubles(turns([places], "mia")).keys()]).toEqual(["D19"]);
  });

  it("keeps the shortest leg per start and way out", () => {
    const legs = legsWith(
      groupEvenings([
        match(["Miss", "D20"], { start: 40 }),
        match(["D20"], { start: 40 }),
        match(["S20", "S20"], { start: 40, out: "straight" }),
      ]),
      "ruffy",
    );
    expect(shortestLegs(legs, "ruffy").map((s) => [s.start, s.out, s.darts])).toEqual([
      [40, "double", 1],
      [40, "straight", 2],
    ]);
  });

  it("draws an evening's dot from 30 darts and the line from five evenings", () => {
    const ones: Segment[] = ["S1", "S1", "S1"];
    const long = Array.from({ length: 12 }, () => [...ones, ...miss3]).flat();
    const matches = Array.from({ length: 5 }, (_, i) => match(long, {}, i * DAY));
    const points = form(groupEvenings([...matches, match(nineDarter, {}, 5 * DAY)]), "ruffy");
    expect(points.map((p) => p.value)).toEqual([3, 3, 3, 3, 3]);
    expect(points.map((p) => p.rolling)).toEqual([null, null, null, null, 3]);
  });
});

describe("moments", () => {
  const slow = (i: number) => match(["Miss", "D20"], { start: 40 }, i * DAY);

  it("names a first leg ever, but not on the first evening", () => {
    const first = match([...miss3, "D20"], { start: 40 }, DAY);
    const evenings = groupEvenings([slow(0), first]);
    expect(moments(evenings[0]?.legs ?? [], [], ["ruffy"])).toEqual([]);
    expect(moments(evenings[1]?.legs ?? [], evenings.slice(0, 1), ["lou"])).toMatchObject([
      { kind: "firstLeg", playerId: "lou", darts: ["D20"] },
    ]);
  });

  it("calls a record only after three evenings", () => {
    const fast = match(["D20"], { start: 40 }, 3 * DAY);
    const evenings = groupEvenings([slow(0), slow(1), slow(2), fast]);
    const now = evenings[3]?.legs ?? [];
    expect(moments(now, evenings.slice(0, 3), ["ruffy"])).toMatchObject([
      { kind: "shortest", start: 40, out: "double", count: 1 },
    ]);
    expect(moments(now, evenings.slice(1, 3), ["ruffy"])).toEqual([]);
  });

  it("remembers a record from a places game that ended early", () => {
    const early = match(["D20"], { start: 40, finish: "places" }, 3 * DAY, ["ruffy", "lou", "mia"]);
    const evenings = groupEvenings([slow(0), slow(1), slow(2), early, match(["D20"], { start: 40 }, 4 * DAY)]);
    const [third, fourth] = evenings.slice(3).map((e, i) => moments(allLegs(e), evenings.slice(0, 3 + i), ["ruffy"]));
    expect(third).toMatchObject([{ kind: "shortest", count: 1 }]);
    expect(fourth).toEqual([]);
  });

  it("compares a match with everything before it, earlier tonight included", () => {
    const [a, b] = [slow(0), match(["D20"], { start: 40 }, HOUR)];
    const split = splitAtMatch(groupEvenings([a, b]), b.id);
    expect(split?.tonight.legs).toHaveLength(2);
    expect(split?.match.map((l) => l.matchId)).toEqual([b.id]);
    expect(split?.past).toEqual([]);
    expect(split?.earlierTonight.legs.map((l) => l.matchId)).toEqual([a.id]);
  });

  it("does not take tonight for an earlier evening", () => {
    const momentsAfter = (...played: PlayedMatch[]) => {
      const split = splitAtMatch(groupEvenings(played), played.at(-1)?.id ?? "");
      return split && moments(split.match, split.past, ["ruffy"], [split.earlierTonight]);
    };
    const fast = (at: number) => match(["D20"], { start: 40 }, at);
    expect(momentsAfter(fast(0))).toEqual([]);
    expect(momentsAfter(slow(0), slow(1), slow(2), fast(2 * DAY + HOUR))).toEqual([]);
    expect(momentsAfter(slow(0), slow(1), slow(2), slow(3), fast(3 * DAY + HOUR))).toMatchObject([
      { kind: "shortest" },
    ]);
    expect(momentsAfter(slow(0), slow(1), slow(2), fast(3 * DAY), fast(3 * DAY + HOUR))).toEqual([]);
  });
});
