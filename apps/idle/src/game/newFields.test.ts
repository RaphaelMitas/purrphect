import { expect, it } from "vitest";
import { openParcel, unseenParcels, waitingParcels } from "./parcels";
import { decode, encode } from "./save";
import { saveOfVersion2 } from "./testing/saveOfVersion2";
import { saveOfVersion3 } from "./testing/saveOfVersion3";
import { saveOfVersion3FromMain } from "./testing/saveOfVersion3FromMain";
import { learnTrick, ranksToSpend } from "./tricks";

const bodyOf = (save: string) => JSON.parse(JSON.parse(save).body);

function opened(text: string, seedIfMissing: number) {
  const decoded = decode(text, seedIfMissing);
  if (decoded.status !== "ok") throw new Error(decoded.status);
  return decoded.state;
}

it("opens a save of version 2 with everything the player had and a parcel for each of six forms and the Hall", () => {
  const state = opened(saveOfVersion2, 77);
  expect(state).toMatchObject(bodyOf(saveOfVersion2));
  expect(waitingParcels(state)).toBe(7);
  expect(openParcel(state)?.opened.number).toBe(1);
});

it("gives a player one seed and keeps it", () => {
  const state = opened(saveOfVersion2, 77);
  expect(state.forever.seed).toBe(77);
  expect(opened(encode(state), 78)).toEqual(state);
});

it("opens a save of version 3 with everything the player had and all form ranks to spend", () => {
  const state = opened(saveOfVersion3, 77);
  expect(state).toMatchObject(bodyOf(saveOfVersion3));
  expect(ranksToSpend(state)).toBe(21);
  expect(ranksToSpend(learnTrick(state, "sunbeam"))).toBe(17);
});

it("keeps the finds beside her and the parcels nobody has seen yet, also while a Trick is learned", () => {
  const state = learnTrick(opened(saveOfVersion3FromMain, 77), "sunbeam");
  const { forever } = bodyOf(saveOfVersion3FromMain);
  expect(state).toMatchObject({ life: bodyOf(saveOfVersion3FromMain).life, forever });
  expect(state.forever.learned).toEqual(["sunbeam"]);
  expect(unseenParcels(state).map(({ finds }) => finds.map(({ id }) => id))).toEqual(forever.unseen);
});
