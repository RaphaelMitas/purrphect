import { describe, expect, it } from "vitest";
import { big } from "@/game/big";
import { config, type FormId, formIds } from "@/game/config";
import { allFinds } from "@/game/parcels";
import { roomIds } from "@/game/rooms";
import type { Forever } from "@/game/state";
import { gameWith } from "@/game/testing/gameWith";
import atlas from "../../assets/rooms/atlas.json";
import { piecesOfHouse, placeSomewhereNew, placesForMimi, placesSheIsIn, type Whereabouts } from "./pieces";

const EVERY_ROOM = { parcelsOpened: 100, livesFinished: 1, treatsEver: big(config.places.moon) };
const home = (form: FormId, forever: Partial<Forever> = {}) => gameWith({ form }, { ...EVERY_ROOM, ...forever });
const everyFindAtRank = (rank: number) =>
  Object.fromEntries(
    allFinds.map(({ id, rarity }) => [id, rank === 0 ? 0 : (config.finds.copiesForRank[rarity][rank - 1] ?? 0)]),
  );

describe("her home", () => {
  it("has a drawing for every form, room and rank", () => {
    const drawn = new Set([...Object.keys(atlas.frames), ...Object.keys(atlas.animations)]);
    for (const form of formIds)
      for (const rank of [0, 1, 2, 3, 4])
        for (const parcelsOpened of [0, 12, 100]) {
          const state = home(form, { finds: everyFindAtRank(rank), parcelsOpened });
          for (const mimi of placesForMimi(state))
            for (const { picture } of piecesOfHouse(state, mimi)) expect(drawn).toContain(picture);
        }
  });

  it("never shows her in a room whose find she already lies in", () => {
    const rooms = placesForMimi(home("kitten", { finds: everyFindAtRank(4) })).map(({ room }) => room);
    expect(new Set(rooms)).toEqual(new Set(["pigeon", "mouse", "dog"]));
    const before = placesForMimi(home("kitten", { finds: everyFindAtRank(3) })).map(({ room }) => room);
    expect(new Set(before)).toEqual(new Set(roomIds));
  });

  it("lets every form use the rooms, and grown ones the roof and the garden too", () => {
    for (const form of formIds) {
      const rooms = new Set(placesForMimi(home(form)).map(({ room }) => room));
      expect(rooms).toEqual(new Set(form === "kitten" ? roomIds : [...roomIds, null]));
    }
  });

  it("leaves out a paw nobody could make out", () => {
    const pawsIn = (form: FormId) =>
      placesForMimi(home(form))
        .filter(({ picture }) => picture.endsWith("/paw"))
        .map(({ room }) => room);
    expect(pawsIn("lynx")).toEqual(roomIds);
    expect(pawsIn("firemane")).toEqual(roomIds.filter((id) => id !== "human"));
  });

  it("counts every room she lies in as another place she is in", () => {
    const placesAtRank = (rank: number, forever: Partial<Forever> = {}) =>
      placesSheIsIn(home("lynx", { finds: everyFindAtRank(rank), ...forever }));
    expect([placesAtRank(3), placesAtRank(4), placesAtRank(4, { parcelsOpened: 32 })]).toEqual([1, 4, 2]);
  });

  it("shows her somewhere else each time she has more than one place", () => {
    for (const form of formIds) {
      const state = home(form);
      let last: Whereabouts | null = null;
      for (let i = 0; i < 40; i++) {
        const next: Whereabouts | null = placeSomewhereNew(state, last, (i * 0.37) % 1);
        expect(next).not.toBeNull();
        if (placesForMimi(state).length > 1) expect(next).not.toEqual(last);
        last = next;
      }
    }
  });

  it("does not outline finds of an animal nobody has met", () => {
    const pictures = piecesOfHouse(home("kitten", { livesFinished: 0 }), null).map(({ picture }) => picture);
    expect(pictures.filter((picture) => picture.startsWith("stand/dog") || picture.startsWith("stand/rabbit"))).toEqual(
      [],
    );
  });
});
