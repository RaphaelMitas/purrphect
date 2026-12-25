import type { FollowerId } from "@/game/config";

export const rarities = ["common", "rare", "epic", "legendary"] as const;
export type Rarity = (typeof rarities)[number];

export type FindId = `${FollowerId}/${string}`;

export interface OpenedFind {
  id: FindId;
  rarity: Rarity;
  rank: 0 | 1 | 2 | 3 | 4;
  rankedUp: boolean;
  isNew: boolean;
  copies: number;
  copiesForNextRank: number | null;
}

export interface OpenedParcel {
  number: number;
  finds: OpenedFind[];
  untilEpic: number | null;
  untilLegendary: number | null;
}

const byRarity = (a: OpenedFind, b: OpenedFind) => rarities.indexOf(a.rarity) - rarities.indexOf(b.rarity);

export function findsInOrder(parcels: readonly OpenedParcel[]): OpenedFind[] {
  const finds = parcels.flatMap((parcel) => parcel.finds);
  return parcels.length > 1 ? finds.sort(byRarity) : finds;
}
