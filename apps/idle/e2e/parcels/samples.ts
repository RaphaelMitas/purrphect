import type { FindId, Rarity } from "@/game/config";
import type { OpenedFind, OpenedParcel } from "@/game/parcels";

type Parcels = readonly [OpenedParcel, ...OpenedParcel[]];

const fresh = (id: FindId, rarity: Rarity): OpenedFind => ({
  id,
  rarity,
  rank: 1,
  rankedUp: true,
  isNew: true,
  copies: 1,
  copiesForNextRank: 4,
});

const again = (id: FindId, rarity: Rarity, copies: number, needed: number, rank: OpenedFind["rank"]): OpenedFind => ({
  id,
  rarity,
  rank,
  rankedUp: false,
  isNew: false,
  copies,
  copiesForNextRank: needed,
});

const raised = (id: FindId, rarity: Rarity, copies: number, needed: number, rank: OpenedFind["rank"]): OpenedFind => ({
  ...again(id, rarity, copies, needed, rank),
  rankedUp: true,
});

const parcel = (number: number, finds: OpenedFind[], untilEpic = 5, untilLegendary = 22): OpenedParcel => ({
  number,
  finds,
  untilEpic,
  untilLegendary,
});

export const SAMPLES = {
  "The very first": [
    parcel(
      1,
      [fresh("mouse/button", "common"), fresh("human/sock", "common"), fresh("human/goodChair", "epic")],
      8,
      29,
    ),
  ],
  "Two new, one rare": [
    parcel(12, [
      fresh("mouse/cork", "common"),
      again("raccoon/bottleCap", "common", 3, 4, 1),
      fresh("raccoon/gardenGnome", "rare"),
    ]),
  ],
  "An epic": [
    parcel(
      14,
      [
        again("mouse/crumb", "common", 7, 12, 2),
        fresh("human/sock", "common"),
        fresh("raccoon/shoppingTrolley", "epic"),
      ],
      8,
      16,
    ),
  ],
  "A legendary": [
    parcel(
      23,
      [
        again("mouse/button", "common", 9, 12, 2),
        again("raccoon/bottleCap", "common", 5, 12, 2),
        fresh("raccoon/safe", "legendary"),
      ],
      8,
      30,
    ),
  ],
  "Only duplicates": [
    parcel(41, [
      again("mouse/button", "common", 10, 12, 2),
      raised("mouse/cork", "common", 12, 30, 3),
      again("pigeon/someonesLetter", "rare", 6, 12, 2),
    ]),
  ],
  "A legendary rank up": [
    parcel(
      77,
      [
        again("mouse/crumb", "common", 21, 30, 3),
        again("raccoon/toaster", "rare", 9, 12, 2),
        raised("raccoon/safe", "legendary", 3, 5, 3),
      ],
      8,
      30,
    ),
  ],
  "Three at once": [
    parcel(50, [
      again("mouse/button", "common", 13, 30, 3),
      fresh("human/sock", "common"),
      fresh("raccoon/toaster", "rare"),
    ]),
    parcel(51, [
      again("mouse/crumb", "common", 14, 30, 3),
      again("raccoon/bottleCap", "common", 6, 12, 2),
      raised("raccoon/gardenGnome", "rare", 4, 12, 2),
    ]),
    parcel(
      52,
      [
        again("mouse/cork", "common", 13, 30, 3),
        again("pigeon/someonesLetter", "rare", 7, 12, 2),
        fresh("human/goodChair", "epic"),
      ],
      8,
      14,
    ),
  ],
  "Only one left": [parcel(300, [again("human/pen", "common", 30, 30, 3)], 8, 30)],
  "Only a box": [{ number: 460, finds: [], untilEpic: null, untilLegendary: null }],
} satisfies Record<string, Parcels>;

export type Sample = keyof typeof SAMPLES;
