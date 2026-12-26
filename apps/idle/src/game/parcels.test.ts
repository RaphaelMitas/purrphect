import { describe, expect, it } from "vitest";
import { nextLife } from "./actions";
import { advance, comeBack } from "./advance";
import { big, div, toNumber } from "./big";
import { config, type Rarity } from "./config";
import {
  allFinds,
  type Find,
  findProgress,
  findsBonus,
  findsOwned,
  gainOf,
  guarantees,
  nextChances,
  type OpenedParcel,
  openParcel,
  putAway,
  putBesideHer,
  revealSeen,
  secondsToNextParcel,
  unseenParcels,
  waitingParcels,
} from "./parcels";
import { decode, encode } from "./save";
import { type Forever, type GameState, newGame } from "./state";
import { change, followers, gameWith, lifeWorth } from "./testing/gameWith";
import { evolutionGoal, income } from "./view";

const HOUR = 3600;
const { firstAfterSeconds, everySeconds, mostWaiting, guaranteedWithin } = config.parcels;

function opening(state: GameState) {
  const result = openParcel(state);
  if (!result) throw new Error("No parcel is waiting");
  return result;
}

const HAS_MET_EVERYONE = { livesFinished: 1, treatsEver: big(config.places.moon) };

function openMany(seed: number, parcels: number, forever: Partial<Forever> = HAS_MET_EVERYONE) {
  let state = change(newGame(0, seed), {}, forever);
  const history: OpenedParcel[] = [];
  for (let i = 0; i < parcels; i++) {
    const result = opening(change(state, {}, { parcelsWaiting: 1 }));
    state = result.state;
    history.push(result.opened);
  }
  return { state, history };
}

const has = (parcel: OpenedParcel, ...rarities: Rarity[]) =>
  parcel.finds.some(({ rarity }) => rarities.includes(rarity));

const longestWait = (history: OpenedParcel[], ...rarities: Rarity[]) => {
  let longest = 0;
  let wait = 0;
  for (const parcel of history) {
    wait++;
    longest = Math.max(longest, wait);
    if (has(parcel, ...rarities)) wait = 0;
  }
  return longest;
};

describe("the countdown", () => {
  it("brings the first parcel after ten minutes and one more every six hours, up to three", () => {
    const waitingAfter = (seconds: number) => waitingParcels(advance(newGame(0, 1), seconds));
    expect([firstAfterSeconds - 1, firstAfterSeconds, firstAfterSeconds + everySeconds].map(waitingAfter)).toEqual([
      0, 1, 2,
    ]);
    const full = advance(newGame(0, 1), 1000 * HOUR);
    expect(waitingParcels(full)).toBe(mostWaiting);
    expect(secondsToNextParcel(full)).toBeNull();
    expect(secondsToNextParcel(opening(full).state)).toBe(everySeconds);
  });

  it("runs the same with the app open or closed, in one step or in many", () => {
    const closed = comeBack(newGame(0, 1), 7 * HOUR * 1000).state;
    let watched = newGame(0, 1);
    for (let i = 0; i < 7 * HOUR; i++) watched = advance(watched, 1);
    expect(waitingParcels(closed)).toBe(2);
    expect(waitingParcels(watched)).toBe(2);
    expect(secondsToNextParcel(watched)).toBeCloseTo(secondsToNextParcel(closed) ?? 0, 6);
  });

  it("brings as many parcels to everybody, whatever they earn", () => {
    const visits = (mice: number, permanent = 1) => {
      let state = gameWith({ followers: followers({ mouse: mice }) });
      const countdowns = Array.from({ length: 40 }, (_, visit) => {
        state = advance(state, (visit % 5) * 4 * HOUR + 60, permanent, visit % 2 === 0);
        for (let i = 0; i < visit % 4; i++) state = openParcel(state)?.state ?? state;
        const { parcelsWaiting, parcelInSeconds, parcelsOpened, discoveriesGranted } = state.forever;
        return { parcelsWaiting, parcelInSeconds, brought: parcelsOpened - discoveriesGranted };
      });
      return { state, countdowns };
    };
    const poor = visits(1);
    const doubled = visits(1, 2);
    const rich = visits(500, 2);
    expect(doubled.countdowns).toEqual(poor.countdowns);
    expect(doubled.state.forever.finds).toEqual(poor.state.forever.finds);
    expect(rich.state.forever.discoveriesGranted).toBeGreaterThan(0);
    expect(rich.countdowns).toEqual(poor.countdowns);
  });

  it("goes on through a next life", () => {
    const kept = { finds: { "mouse/cork": 2 }, parcelInSeconds: 50, parcelsWaiting: 1 };
    expect(nextLife(lifeWorth(big(1e16), {}, kept)).forever).toMatchObject({ livesFinished: 1, ...kept });
  });
});

describe("discoveries", () => {
  it("bring one parcel each, even with three waiting, and only once", () => {
    let state = gameWith({}, { parcelsWaiting: mostWaiting, treatsEver: big(config.places.hall) });
    for (let left = mostWaiting + 1; left > 0; left--) {
      expect(waitingParcels(state)).toBe(left);
      state = opening(state).state;
    }
    expect(openParcel(state)).toBeNull();
    expect(waitingParcels(change(state, {}, { treatsEver: big(config.places.moon) }))).toBe(1);
  });
});

describe("a parcel", () => {
  it("holds a fixed epic the first time", () => {
    for (const seed of [1, 2]) {
      const { history } = openMany(seed, 1);
      expect(history).toMatchObject([
        {
          number: 1,
          finds: config.parcels.first.map((id) => ({ id, isNew: true, rankedUp: true, rank: 1, copies: 1 })),
        },
      ]);
    }
  });

  it("holds the same finds after a restart, but others for another player", () => {
    const waiting = change(openMany(5, 9).state, {}, { parcelsWaiting: 2 });
    const restarted = decode(encode(waiting), 99);
    if (restarted.status !== "ok") throw new Error(restarted.status);
    const twice = (state: GameState) => [opening(state).opened, opening(opening(state).state).opened];
    expect(twice(restarted.state)).toEqual(twice(waiting));
    expect(openMany(6, 9).state.forever.finds).not.toEqual(openMany(5, 9).state.forever.finds);
  });

  it("reports exactly what it adds", () => {
    let state = newGame(0, 4);
    for (let i = 0; i < 60; i++) {
      const before = change(state, {}, { parcelsWaiting: 1 });
      const { state: after, opened } = opening(before);
      for (const find of allFinds) {
        const drawn = opened.finds.filter(({ id }) => id === find.id);
        const last = drawn.at(-1);
        expect(findProgress(after, find).copies - findProgress(before, find).copies).toBe(drawn.length);
        if (last) expect(last).toMatchObject(findProgress(after, find));
        expect(drawn.some(({ isNew }) => isNew)).toBe(!before.forever.finds[find.id] && drawn.length > 0);
        expect(drawn.filter(({ rankedUp }) => rankedUp)).toHaveLength(
          findProgress(after, find).rank - findProgress(before, find).rank,
        );
      }
      state = after;
    }
  });
});

describe("luck", () => {
  const players = Array.from({ length: 300 }, (_, seed) => openMany(seed, 60));

  it("keeps every promise of an epic or legendary find, and needs them only for unlucky players", () => {
    const epicWaits = players.map(({ history }) => longestWait(history, "epic", "legendary"));
    const legendaryWaits = players.map(({ history }) => longestWait(history, "legendary"));
    expect(Math.max(...epicWaits)).toBe(guaranteedWithin.epic);
    expect(Math.max(...legendaryWaits)).toBe(guaranteedWithin.legendary);
    expect(Math.min(...legendaryWaits)).toBeLessThan(guaranteedWithin.legendary);
    for (const { history } of players)
      for (const [i, parcel] of history.slice(1).entries()) {
        if (history[i]?.untilEpic === 1) expect(has(parcel, "epic", "legendary")).toBe(true);
        if (history[i]?.untilLegendary === 1) expect(has(parcel, "legendary")).toBe(true);
      }
  });

  it("hands out the published odds", () => {
    const parcels = players.flatMap(({ history }) => history.slice(1, 8));
    const share = (rarity: Rarity, places: number[]) =>
      parcels.flatMap(({ finds }) => finds.filter((find, i) => places.includes(i) && find.rarity === rarity)).length /
      (parcels.length * places.length);
    expect(share("rare", [0, 1])).toBeCloseTo(config.parcels.rareChance, 1);
    expect(share("common", [2])).toBe(0);
    expect(share("legendary", [2])).toBeCloseTo(config.parcels.lastFind.legendary, 1);
    expect(share("epic", [2])).toBeCloseTo(config.parcels.lastFind.epic, 1);
  });

  it("repeats no epic or legendary find before all of them are there", () => {
    for (const { history } of players)
      for (const rarity of ["epic", "legendary"]) {
        const drawn = history.flatMap(({ finds }) => finds.filter((find) => find.rarity === rarity));
        const kinds = allFinds.filter((find) => find.rarity === rarity).length;
        expect(drawn.slice(0, kinds).every(({ isNew }) => isNew)).toBe(true);
      }
  });
});

describe("a full collection", () => {
  const copies = allFinds.reduce((sum, { rarity }) => sum + (config.finds.copiesForRank[rarity].at(-1) ?? 0), 0);
  const { state, history } = openMany(3, Math.ceil(copies / 3) + 1);

  it("is reached without wasting a find, after which a parcel is only a box", () => {
    expect(history.flatMap(({ finds }) => finds)).toHaveLength(copies);
    expect(allFinds.every((find) => findProgress(state, find).rank === 4)).toBe(true);
    expect(findsOwned(state)).toBe(48);
    expect(findsBonus(state)).toBeCloseTo(5.8, 6);
    expect(history.at(-1)).toMatchObject({ finds: [], untilEpic: null, untilLegendary: null });
  });

  it("ends the promise of a rarity that is complete instead of paying it in the next lower one", () => {
    const finds = Object.fromEntries(allFinds.filter(({ rarity }) => rarity === "legendary").map(({ id }) => [id, 5]));
    const lateGame = (seed: number) =>
      change(newGame(0, seed), {}, { finds, parcelsWaiting: 1, parcelsOpened: 200, sinceLegendary: 90 });
    expect(guarantees(lateGame(1))).toEqual({ untilEpic: guaranteedWithin.epic, untilLegendary: null });
    const withEpic = Array.from({ length: 200 }, (_, seed) => opening(lateGame(seed)).opened).filter((parcel) =>
      has(parcel, "epic"),
    );
    expect(withEpic.length / 200).toBeCloseTo(config.parcels.lastFind.epic + config.parcels.lastFind.legendary, 1);
  });
});

it("goes on for somebody who had completed the first four sets, with both guarantees due at once", () => {
  const isNewSet = ({ id }: Find) => id.startsWith("dog/") || id.startsWith("rabbit/");
  const finds = Object.fromEntries(
    allFinds
      .filter((find) => !isNewSet(find))
      .map(({ id, rarity }) => [id, config.finds.copiesForRank[rarity].at(-1) ?? 0]),
  );
  const before = change(newGame(0, 1), {}, { finds, parcelsOpened: 300, sinceEpic: 40, sinceLegendary: 90 });
  expect(opening(change(before, {}, { parcelsWaiting: 1 })).opened.finds).toEqual([]);
  let state = change(before, {}, HAS_MET_EVERYONE);
  expect(guarantees(state)).toEqual({ untilEpic: 1, untilLegendary: 1 });
  for (const best of ["legendary", undefined, undefined] as const) {
    const { state: after, opened } = opening(change(state, {}, { parcelsWaiting: 1 }));
    expect(opened.finds.every(isNewSet)).toBe(true);
    if (best) expect(has(opened, best)).toBe(true);
    state = after;
  }
});

it("holds nothing of an animal that cannot be hired yet", () => {
  const animalsIn = (forever: Partial<Forever>) => {
    const { history } = openMany(5, 60, forever);
    return new Set(history.flatMap(({ finds }) => finds.map(({ id }) => id.split("/")[0])));
  };
  const first = ["mouse", "pigeon", "raccoon", "human"];
  expect(animalsIn({})).toEqual(new Set(first));
  expect(animalsIn({ livesFinished: 1 })).toEqual(new Set([...first, "dog"]));
  expect(animalsIn(HAS_MET_EVERYONE)).toEqual(new Set([...first, "dog", "rabbit"]));
});

it("finds raise the income at once, but never the goal of the life that is running", () => {
  const state = change(nextLife(lifeWorth(big(1e16))), {}, { parcelsWaiting: 1 });
  const after = opening(state).state;
  expect(toNumber(div(income(after), income(state)))).toBeCloseTo(1 + 0.02 + 0.02 + 0.08, 9);
  expect(evolutionGoal(after)).toEqual(evolutionGoal(state));
});

describe("the places beside her", () => {
  it("take the first epic by themselves, then what the player puts there, and are only swapped when asked", () => {
    const { state } = opening(gameWith({}, { parcelsWaiting: 1 }));
    const beside = ({ forever }: GameState) => forever.findsBesideHer;
    expect(beside(state)).toEqual(["mouse/dollsArmchair"]);
    const full = putBesideHer(state, "raccoon/safe");
    expect(putBesideHer(full, "human/goodChair")).toBe(full);
    expect(beside(putBesideHer(full, "human/goodChair", "mouse/dollsArmchair"))).toEqual([
      "human/goodChair",
      "raccoon/safe",
    ]);
    expect(beside(putAway(full, "mouse/dollsArmchair"))).toEqual(["raccoon/safe"]);
  });

  it("stay as they are over a restart and a new life", () => {
    const chosen = putBesideHer(putBesideHer(lifeWorth(big(1e16)), "raccoon/safe"), "mouse/dollsArmchair");
    const decoded = decode(encode(nextLife(chosen)), 1);
    if (decoded.status !== "ok") throw new Error(decoded.status);
    expect(decoded.state.forever.findsBesideHer).toEqual(["raccoon/safe", "mouse/dollsArmchair"]);
  });
});

describe("a parcel whose reveal was not seen", () => {
  it("can be shown again after a restart, exactly as it was, and grants nothing twice", () => {
    let state = change(openMany(5, 40).state, {}, { parcelsWaiting: 3, unseen: [] });
    const opened = [1, 2, 3].map(() => {
      const result = opening(state);
      state = result.state;
      return result.opened.finds;
    });
    const decoded = decode(encode(state), 1);
    if (decoded.status !== "ok") throw new Error(decoded.status);
    expect(unseenParcels(decoded.state).map(({ finds }) => finds)).toEqual(opened);
    expect(decoded.state.forever.finds).toEqual(state.forever.finds);
    expect(unseenParcels(revealSeen(decoded.state))).toEqual([]);
  });

  it("tells how much faster treats come in after opening it, also with a large collection", () => {
    const team = { followers: followers({ mouse: 5 }) };
    const before = change(openMany(8, 60).state, team, { parcelsWaiting: 2, unseen: [] });
    const first = opening(before);
    const second = opening(first.state);
    const faster = toNumber(div(income(second.state), income(before))) - 1;
    expect(faster).toBeGreaterThan(0);
    expect(gainOf([first.opened, second.opened])).toBeCloseTo(faster, 9);
  });
});

describe("the chances the player is told", () => {
  const full = (...complete: Rarity[]) =>
    Object.fromEntries(allFinds.filter(({ rarity }) => complete.includes(rarity)).map(({ id }) => [id, 35]));
  const cases: [string, Partial<GameState["forever"]>][] = [
    ["in the usual case", {}],
    ["with every legendary complete", { finds: full("legendary") }],
    ["with only rare ones left", { finds: full("common", "epic", "legendary") }],
    ["right before the promised epic", { sinceEpic: guaranteedWithin.epic - 1 }],
    ["right before the promised legendary", { sinceLegendary: guaranteedWithin.legendary - 1 }],
  ];

  it.each(cases)("are what parcels really hold %s", (_, forever) => {
    const rolls = 4000;
    const stateOf = (seed: number) => change(newGame(0, seed), {}, { parcelsOpened: 9, parcelsWaiting: 1, ...forever });
    const told = nextChances(stateOf(1));
    const seen = {
      usual: { common: 0, rare: 0, epic: 0, legendary: 0 },
      last: { common: 0, rare: 0, epic: 0, legendary: 0 },
    };
    for (let seed = 1; seed <= rolls; seed++) {
      opening(stateOf(seed)).opened.finds.forEach(({ rarity }, i) => {
        if (i < 2) seen.usual[rarity] += 1 / rolls / 2;
        else seen.last[rarity] += 1 / rolls;
      });
    }
    for (const rarity of ["common", "rare", "epic", "legendary"] as const) {
      expect(told?.usual[rarity]).toBeCloseTo(seen.usual[rarity], 1);
      expect(told?.last[rarity]).toBeCloseTo(seen.last[rarity], 1);
    }
  });

  it("end when everything is complete", () => {
    expect(nextChances(change(newGame(0, 1), {}, { finds: full("common", "rare", "epic", "legendary") }))).toBeNull();
  });
});
