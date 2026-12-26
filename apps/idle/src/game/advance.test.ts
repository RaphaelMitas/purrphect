import { describe, expect, it } from "vitest";
import { advance, comeBack } from "./advance";
import { big, div, fromLog10, log10, toNumber, ZERO } from "./big";
import { config } from "./config";
import { type GameState, newGame } from "./state";
import { change, followers } from "./testing/gameWith";
import { income } from "./view";

const HOUR = 3600;
const DAY = 24 * HOUR;
const start = 1_800_000_000_000;

const working = change(newGame(start, 1), { followers: followers({ mouse: 40, pigeon: 12 }) });
const secondsPaid = (before: GameState, after: GameState) => toNumber(div(after.life.treats, income(before)));
const later = (seconds: number) => start + seconds * 1000;

describe("advance", () => {
  it("gives the same result in one step or in many, with Zoomies and auto-buy running", () => {
    const busy = change(
      working,
      { zoomiesSeconds: 12.5, followers: followers({ mouse: 40, pigeon: 12, human: 1 }) },
      { livesFinished: 3, stars: 1, purrPower: big(500) },
    );
    const once = advance(busy, 300);
    let ticked = busy;
    for (let i = 0; i < 3000; i++) ticked = advance(ticked, 0.1);
    expect(log10(ticked.life.treatsThisLife)).toBeCloseTo(log10(once.life.treatsThisLife), 6);
    expect(ticked.life.followers).toEqual(once.life.followers);
    expect(ticked.life.demands).toBe(once.life.demands);
    expect(ticked.forever.seenAt).toBeCloseTo(once.forever.seenAt, 3);
  });

  it("buys nothing before the first Next Life", () => {
    expect(advance(working, HOUR).life.followers).toEqual(working.life.followers);
  });

  it("applies the permanent multiplier from outside", () => {
    expect(secondsPaid(working, advance(working, 10, 2))).toBeCloseTo(20, 9);
  });

  it.each([0, -5, Number.NaN, Infinity])("ignores a step of %d seconds", (seconds) => {
    expect(advance(working, seconds)).toBe(working);
  });
});

describe("coming back", () => {
  it("pays twelve full hours, a fifth until day seven and nothing after", () => {
    const paidAfter = (seconds: number) => secondsPaid(working, comeBack(working, later(seconds)).state) / HOUR;
    expect(paidAfter(12 * HOUR)).toBeCloseTo(12, 9);
    expect(paidAfter(22 * HOUR)).toBeCloseTo(14, 9);
    expect(paidAfter(7 * DAY)).toBeCloseTo(12 + 156 * 0.2, 9);
    expect(paidAfter(3650 * DAY)).toBe(paidAfter(7 * DAY));
  });

  it("reports what was earned and lets a cosy cat earn more", () => {
    const cosy = change(working, { form: "loaf" });
    const { away, earned } = comeBack(cosy, later(HOUR));
    expect(away).toBe(HOUR);
    expect(toNumber(div(earned, income(cosy)))).toBeCloseTo(HOUR * config.paths.cosy.awayMultiplier, 6);
  });

  it("counts an absence as part of the life, but not as watched", () => {
    const { life } = comeBack(advance(working, 10), later(HOUR)).state;
    expect(life).toMatchObject({ secondsThisLife: HOUR, secondsWatched: 10 });
  });

  it("lets Zoomies run out in the background instead of lasting all night", () => {
    const zooming = change(working, { zoomiesSeconds: 15 });
    const { state } = comeBack(zooming, later(8 * HOUR));
    expect(state.life.zoomiesSeconds).toBe(0);
    expect(secondsPaid(zooming, state)).toBeCloseTo(8 * HOUR + 15 * (config.zoomies.multiplier - 1), 3);
  });

  it("pays nothing for a clock set back and nothing twice for one set forward", () => {
    const ahead = comeBack(working, later(10 * HOUR)).state;
    expect(comeBack(ahead, later(0))).toEqual({ state: ahead, away: 0, earned: ZERO });
    expect(comeBack(ahead, later(10 * HOUR)).state).toBe(ahead);
  });

  it("forgives a clock that was wrong by more than a day without paying", () => {
    const farAhead = comeBack(working, later(400 * DAY)).state;
    const corrected = comeBack(farAhead, later(60));
    expect(corrected).toMatchObject({
      away: 0,
      earned: ZERO,
      state: { life: { treats: farAhead.life.treats }, forever: { seenAt: later(60) } },
    });
    expect(comeBack(corrected.state, later(120)).away).toBe(60);
  });

  it("does not count time twice that was already played live", () => {
    const played = advance(working, 600);
    expect(comeBack(played, later(600)).away).toBe(0);
  });

  it("stays fast and finite with absurd amounts", () => {
    const treats = fromLog10(1e9);
    const absurd = change(working, { treats }, { treatsEver: treats, livesFinished: 1, stars: 1 });
    const began = performance.now();
    const after = advance(absurd, 60);
    expect(performance.now() - began).toBeLessThan(200);
    expect(Number.isFinite(log10(after.life.treats))).toBe(true);
    expect(Number.isFinite(log10(income(after)))).toBe(true);
  });
});
