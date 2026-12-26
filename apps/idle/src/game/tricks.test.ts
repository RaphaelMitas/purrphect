import { describe, expect, it } from "vitest";
import { buyDemand, buyFollower, newUniverse, nextLife, pet } from "./actions";
import { advance } from "./advance";
import { type Big, big, div, fromLog10, log10, sub, toNumber } from "./big";
import { config, followerIds, formIds, pathIds, type TrickId, trickIds } from "./config";
import { openParcel, waitingParcels } from "./parcels";
import type { GameState, Life } from "./state";
import { change, followers, gameWith, lifeWorth } from "./testing/gameWith";
import {
  chooseFavourite,
  clashingTricks,
  favouriteEffect,
  knownTricks,
  learnTrick,
  nextTrickPrice,
  ranksToSpend,
  trickNumbers,
  wearTricks,
} from "./tricks";
import {
  basksInSunbeam,
  demandCost,
  demandPrice,
  evolutionGoal,
  followerCost,
  followerIncome,
  followerPrice,
  income,
  multipliers,
  nextMilestoneMultiplier,
  zoomiesLength,
  zoomiesMultiplier,
} from "./view";

const HOUR = 3600;
const { ranksForNext, sunbeam, kneading, longLunch, impulseBuyer, favourite, oldHabits } = config.tricks;
const ratio = (a: Big, b: Big) => toNumber(div(a, b));
const earned = (before: GameState, after: GameState) => sub(after.life.treatsThisLife, before.life.treatsThisLife);

const lived = (lives: number) => {
  const { livesAsForm } = gameWith({}).forever;
  for (const form of formIds) livesAsForm[form] = lives;
  return livesAsForm;
};
const master = lifeWorth(big(1e20), { secondsThisLife: 1e5 }, { livesFinished: 1, livesAsForm: lived(35) });
const learnedAll = trickIds.reduce(learnTrick, master);

describe("learning", () => {
  it("costs form ranks, in any order, until all six are learned", () => {
    let state = master;
    for (const [i, trick] of [...trickIds].reverse().entries()) {
      expect(nextTrickPrice(state)).toBe(ranksForNext[i]);
      const learned = learnTrick(state, trick);
      expect(ranksToSpend(state) - ranksToSpend(learned)).toBe(ranksForNext[i]);
      expect(learnTrick(learned, trick)).toBe(learned);
      state = learned;
    }
    expect(nextTrickPrice(state)).toBeNull();
    expect(ranksToSpend(state)).toBe(40 - 28);
  });

  it("waits for the second life and for enough ranks", () => {
    const early = change(master, {}, { livesFinished: 0 });
    const poor = change(master, {}, { livesAsForm: { ...lived(0), kitten: 15 } });
    expect(learnTrick(early, "sunbeam")).toBe(early);
    expect(learnTrick(poor, "sunbeam")).toBe(poor);
  });
});

describe("wearing", () => {
  it("allows two learned Tricks and changes them only with the next life", () => {
    expect(wearTricks(learnedAll, ["sunbeam", "longLunch", "kneading"])).toBe(learnedAll);
    expect(wearTricks(master, ["sunbeam"])).toBe(master);
    const chosen = chooseFavourite(wearTricks(learnedAll, ["favourite", "oldHabits"]), "rabbit");
    expect(chosen.life).toEqual(learnedAll.life);
    const reborn = nextLife(change(chosen, { form: "lynx" }));
    expect(knownTricks(reborn.life.tricks)).toEqual(["favourite", "oldHabits"]);
    expect(reborn).toMatchObject({ life: { oldPath: "wild" }, forever: { favourite: "rabbit" } });
    const changed = wearTricks(reborn, ["sunbeam"]);
    expect(changed.life).toEqual(reborn.life);
  });

  it("names the two Tricks that work against each other", () => {
    expect(clashingTricks(["kneading", "sunbeam"])).toEqual(["sunbeam", "kneading"]);
    expect(clashingTricks(["kneading", "longLunch"])).toBeNull();
  });

  it("goes on through a new universe", () => {
    const starry = lifeWorth(fromLog10(config.universe.firstStarDigits), { secondsThisLife: 1e5 }, master.forever);
    const ready = change(starry, {}, { learned: ["kneading"], worn: ["kneading"], treatsThisUniverse: big(1e24) });
    expect(newUniverse(ready)).toMatchObject({
      life: { tricks: ["kneading"] },
      forever: { stars: 1, learned: ["kneading"] },
    });
  });
});

const household = (life: Partial<Life> = {}) =>
  gameWith(
    { treats: big(1e6), followers: followers({ mouse: 30, pigeon: 30, raccoon: 30, dog: 30, rabbit: 30 }), ...life },
    { treatsThisUniverse: big(1e20) },
  );

const zooming = (state: GameState) => change(state, { zoomiesSeconds: 15 });

function observe(state: GameState) {
  const zoomed = zooming(state);
  const hour = advance(state, HOUR, 1, true);
  const petted = pet(advance(state, 1));
  const parcel = openParcel(hour);
  const prices = (from: GameState) => followerIds.map((id) => log10(followerCost(from, id, 1).cost));
  return {
    animals: followerIds.map((id) => log10(followerIncome(state, id, 30))),
    firstSeconds: log10(earned(state, advance(state, 10))),
    laterSeconds: log10(earned(advance(state, 10), advance(state, 20))),
    firstHourAway: log10(earned(state, hour)),
    laterHoursAway: log10(earned(hour, advance(state, 12 * HOUR, 1, true))) - log10(earned(state, hour)),
    pet: log10(petted.gain) - log10(income(state)),
    purr: petted.state.life.purr,
    zoomies: [zoomiesMultiplier(state), zoomiesLength(state)],
    prices: prices(state),
    pricesInZoomies: prices(zoomed),
    demandPrice: log10(demandCost(state)),
    demandPriceInZoomies: log10(demandCost(zoomed)),
    neverTouched: {
      parcels: [waitingParcels(hour), hour.forever.parcelInSeconds, parcel?.opened],
      growth: [demandPrice(zoomed).growth, ...followerIds.map((id) => followerPrice(zoomed, id).growth)],
      milestones: followerIds.map((id) => nextMilestoneMultiplier(state, id)),
      demandStrength: ratio(multipliers(buyDemand(state)).demands, multipliers(state).demands),
      power: nextLife(state).forever.purrPower,
      goal: evolutionGoal(state),
    },
  };
}

const rounded = (value: unknown) =>
  JSON.stringify(value, (_, part) => (typeof part === "number" ? part.toFixed(6) : part));

function changedBy(trick: TrickId, life: Partial<Life> = {}) {
  const usual = observe(household(life));
  const tricky = observe(household({ ...life, tricks: [trick] }));
  const before = new Map(Object.entries(usual));
  return Object.entries(tricky).flatMap(([name, value]) =>
    rounded(value) === rounded(before.get(name)) ? [] : [name],
  );
}

describe("a Trick changes what it promises and nothing else:", () => {
  it.each<[TrickId, string[], Partial<Life>?]>([
    ["sunbeam", ["laterSeconds"]],
    ["kneading", ["pet"]],
    ["longLunch", ["firstHourAway", "laterHoursAway"]],
    ["impulseBuyer", ["pricesInZoomies", "demandPriceInZoomies"]],
    ["favourite", ["animals", "firstSeconds", "laterSeconds", "firstHourAway"]],
    ["oldHabits", [], { oldPath: null }],
    ["oldHabits", ["firstHourAway"], { oldPath: "cosy" }],
    ["oldHabits", ["pet", "purr", "zoomies"], { oldPath: "wild" }],
    ["oldHabits", ["demandPrice", "demandPriceInZoomies"], { oldPath: "mystic" }],
  ])("%s changes %j", (trick, promised, life) => {
    expect(changedBy(trick, life)).toEqual(promised);
  });
});

describe("the size of", () => {
  const usual = household();
  const withTrick = (trick: TrickId, life: Partial<Life> = {}) => household({ tricks: [trick], ...life });

  it("Sunbeam: double after ten seconds without a pet, while the player watches", () => {
    const start = withTrick("sunbeam");
    const basking = advance(start, sunbeam.secondsWithoutPet);
    expect([start, basking, pet(basking).state].map(basksInSunbeam)).toEqual([false, true, false]);
    expect(ratio(earned(basking, advance(basking, 10)), earned(start, basking))).toBeCloseTo(sunbeam.multiplier, 9);
    expect(trickNumbers(advance(start, 4)).secondsToSunbeam).toBeCloseTo(6, 9);
    const manySteps = Array.from({ length: 300 }).reduce<GameState>((state) => advance(state, 0.1), start);
    expect(ratio(earned(start, manySteps), earned(start, advance(start, 30)))).toBeCloseTo(1, 2);
  });

  it("Sunbeam: not taken away by the human's pats", () => {
    const helped = withTrick("sunbeam", { followers: followers({ human: 30 }) });
    expect(basksInSunbeam(advance(helped, 11))).toBe(true);
  });

  it("Kneading: double while the player keeps petting, however fast, and nothing for the human's pats", () => {
    const start = withTrick("kneading");
    const pettedForTenSeconds = (from: GameState, petsPerSecond: number) => {
      let state = from;
      for (let i = 0; i < 10 * petsPerSecond; i++) state = pet(advance(state, 1 / petsPerSecond)).state;
      return state.life.treatsThisLife;
    };
    for (const petsPerSecond of [1, 4, 8]) {
      const [kneaded, plain] = [start, usual].map((from) => pettedForTenSeconds(from, petsPerSecond));
      expect(ratio(sub(kneaded ?? big(0), plain ?? big(0)), income(usual))).toBeCloseTo(
        10 * (kneading.multiplier - 1),
        4,
      );
    }
    const helped = withTrick("kneading", { followers: followers({ human: 30 }) });
    expect(advance(helped, 10).life.treats).toEqual(advance(change(helped, { tricks: [] }), 10).life.treats);
  });

  it("Long Lunch: seven hours for the first one away, the usual for the rest", () => {
    const away = (state: GameState, hours: number) => earned(state, advance(state, hours * HOUR, 1, true));
    const start = withTrick("longLunch");
    expect(ratio(away(start, 1), away(usual, 1))).toBeCloseTo(longLunch.share, 9);
    for (const hours of [12, 200])
      expect(ratio(sub(away(start, hours), away(usual, hours)), away(usual, 1))).toBeCloseTo(longLunch.share - 1, 6);
  });

  it("Impulse Buyer: everything for half during Zoomies", () => {
    const start = withTrick("impulseBuyer");
    for (const id of followerIds)
      expect(ratio(followerCost(start, id, 1).cost, followerCost(zooming(start), id, 1).cost)).toBeCloseTo(
        impulseBuyer.discount,
        1,
      );
    expect(ratio(demandCost(start), demandCost(zooming(start)))).toBeCloseTo(impulseBuyer.discount, 6);
    const paid = (state: GameState) => sub(state.life.treats, buyFollower(state, "rabbit", 1).life.treats);
    const rich = change(start, { treats: big(1e21) }, { livesFinished: 1, treatsEver: big(1e20) });
    expect(ratio(paid(rich), paid(zooming(rich)))).toBeCloseTo(impulseBuyer.discount, 6);
  });

  it("The Favourite: three times for one, a little less from the others, and never a trap", () => {
    const loved = chooseFavourite(withTrick("favourite"), "dog");
    const perAnimal = followerIds.map((id) => ratio(followerIncome(loved, id, 30), followerIncome(usual, id, 30)));
    expect(perAnimal).toEqual(
      followerIds.map((id) => expect.closeTo(id === "dog" ? favourite.multiplier : favourite.others, 9)),
    );
    for (const id of followerIds) {
      const effect = favouriteEffect(usual, id);
      expect(effect).toBeCloseTo(ratio(income(chooseFavourite(loved, id)), income(usual)), 9);
      expect(effect).toBeGreaterThanOrEqual(0.75);
    }
    expect(favouriteEffect(usual, "raccoon", true)).toBeGreaterThan(favouriteEffect(usual, "raccoon"));
    expect(favouriteEffect(zooming(usual), "raccoon")).toBe(favouriteEffect(usual, "raccoon"));
    const mouseOnly = gameWith({ followers: followers({ mouse: 1 }) });
    expect(favouriteEffect(mouseOnly, "rabbit")).toBeCloseTo(favourite.others, 9);
    expect(favouriteEffect(mouseOnly, "mouse")).toBeCloseTo(favourite.multiplier, 9);
  });

  it("Old Habits: half of what the last path gives, and nothing extra on the same path again", () => {
    const { cosy, wild, mystic } = config.paths;
    const half = (without: number, full: number) => without + (full - without) * oldHabits.shareOfGift;
    const [afterCosy, afterWild, afterMystic] = pathIds.map((oldPath) => withTrick("oldHabits", { oldPath }));
    if (!afterCosy || !afterWild || !afterMystic) throw new Error("There are three paths");
    const hourAway = (state: GameState) => earned(state, advance(state, HOUR, 1, true));
    expect(ratio(hourAway(afterCosy), hourAway(usual))).toBeCloseTo(half(1, cosy.awayMultiplier), 9);
    expect(pet(afterWild).state.life.purr).toBe(half(1, wild.petStrength));
    expect(zoomiesMultiplier(afterWild)).toBe(half(config.zoomies.multiplier, wild.zoomiesMultiplier));
    expect(ratio(demandCost(usual), demandCost(afterMystic))).toBeCloseTo(half(1, mystic.demandDiscount), 3);
    const wildAgain = change(afterWild, { form: "scruff" });
    expect(observe(wildAgain)).toEqual(observe(change(wildAgain, { tricks: [] })));
  });
});
