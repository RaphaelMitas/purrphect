import { describe, expect, it } from "vitest";
import { buyDemand, pet } from "./actions";
import { advance } from "./advance";
import { type Big, big, div, sub, toNumber } from "./big";
import { config, type FollowerId } from "./config";
import { openParcel } from "./parcels";
import { nextRoom, parcelsToNextRoom, roomIds, roomOpen } from "./rooms";
import { type GameState, newGame } from "./state";
import { change, followers, gameWith } from "./testing/gameWith";
import { evolutionGoal, income } from "./view";

const { opensAfterParcels, secondsPaidPerDemand, strongerZoomies } = config.rooms;
const ratio = (a: Big, b: Big) => toNumber(div(a, b));

function openAnother(state: GameState) {
  const result = openParcel(change(state, {}, { parcelsWaiting: 1 }));
  if (!result) throw new Error("No parcel is waiting");
  return result;
}

describe("rooms", () => {
  it("open by themselves in a fixed order, and the parcel that opens one says so", () => {
    let state = newGame(0, 1);
    const opened: [number, FollowerId][] = [];
    for (let number = 1; number <= 90; number++) {
      const announced = nextRoom(state);
      const left = parcelsToNextRoom(state);
      const result = openAnother(state);
      state = result.state;
      expect(result.opened.room).toBe(left === 1 ? announced : null);
      if (result.opened.room) opened.push([number, result.opened.room]);
    }
    expect(opened).toEqual([
      [12, "pigeon"],
      [20, "mouse"],
      [32, "raccoon"],
      [48, "human"],
      [66, "dog"],
      [88, "rabbit"],
    ]);
    expect(roomIds.every((id) => roomOpen(state, id))).toBe(true);
    expect([nextRoom(state), parcelsToNextRoom(state)]).toEqual([null, null]);
  });

  it("help only animals that live there", () => {
    const empty = gameWith({ followers: followers({ mouse: 1 }), treats: big(1e9), zoomiesSeconds: 5 });
    const furnished = change(empty, {}, { parcelsOpened: 200 });
    expect(income(furnished)).toEqual(income(empty));
    expect(pet(furnished).gain).toEqual(pet(empty).gain);
    expect(buyDemand(furnished).life).toEqual(buyDemand(empty).life);
  });

  it("do not move the goal of the life that is running", () => {
    const before = gameWith({ strengthAtBirth: 3 }, { livesFinished: 4, parcelsOpened: opensAfterParcels.mouse - 1 });
    const { state, opened } = openAnother(before);
    expect(opened.room).toBe("mouse");
    expect(evolutionGoal(state)).toEqual(evolutionGoal(before));
  });
});

describe("the room of", () => {
  const without = (id: FollowerId, team: Partial<Record<FollowerId, number>>) =>
    gameWith({ followers: followers(team), treats: big(1e9) }, { parcelsOpened: opensAfterParcels[id] - 1 });
  const withRoom = (id: FollowerId, state: GameState) => change(state, {}, { parcelsOpened: opensAfterParcels[id] });
  const earned = (state: GameState, seconds: number, away = false) =>
    sub(advance(state, seconds, 1, away).life.treats, state.life.treats);

  it("the mouse doubles what company adds", () => {
    const small = without("mouse", { mouse: 1, pigeon: 1 });
    const pigeon = income(change(small, { followers: followers({ pigeon: 1 }) }));
    const mice = (state: GameState) => sub(income(state), pigeon);
    expect(ratio(mice(withRoom("mouse", small)), mice(small))).toBeCloseTo(2 / 1.5, 9);
  });

  it("the raccoon doubles the night shift, but not the day", () => {
    const small = without("raccoon", { raccoon: 1 });
    expect(ratio(earned(withRoom("raccoon", small), 60, true), earned(small, 60, true))).toBeCloseTo(2, 6);
    expect(ratio(earned(withRoom("raccoon", small), 60), earned(small, 60))).toBeCloseTo(1, 6);
  });

  it("the human has two hands free", () => {
    const small = without("human", { human: 1 });
    expect(advance(small, 10).life.purr).toBe(10);
    expect(advance(withRoom("human", small), 10).life.purr).toBe(20);
  });

  it("the dog doubles the order it keeps", () => {
    const small = without("dog", { rabbit: 1, dog: 1 });
    const alone = change(small, { followers: followers({ dog: 1 }) });
    const rabbits = (state: GameState) => sub(income(state), income(alone));
    expect(ratio(rabbits(withRoom("dog", small)), rabbits(small))).toBeCloseTo(2, 9);
  });

  it.each([1, 2])(
    "the pigeon pays five minutes of income for a demand, with a permanent multiplier of %d",
    (permanent) => {
      const small = without("pigeon", { mouse: 40, pigeon: 1 });
      const { life } = buyDemand(small, permanent);
      const paid = buyDemand(withRoom("pigeon", small), permanent);
      expect(ratio(sub(paid.life.treats, life.treats), income(small, permanent))).toBeCloseTo(secondsPaidPerDemand, 3);
      expect(paid.life.treatsThisLife.m).toBeGreaterThan(0);
    },
  );

  it("the rabbit makes Zoomies worth two more, on every path", () => {
    for (const [form, usual] of [
      ["kitten", config.zoomies.multiplier],
      ["scruff", config.paths.wild.zoomiesMultiplier],
    ] as const) {
      const small = change(without("rabbit", { rabbit: 1 }), { form, zoomiesSeconds: 5 });
      expect(ratio(pet(withRoom("rabbit", small)).gain, pet(small).gain)).toBeCloseTo(
        (usual + strongerZoomies) / usual,
        9,
      );
    }
  });
});
