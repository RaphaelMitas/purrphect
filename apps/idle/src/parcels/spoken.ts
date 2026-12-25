import type { Messages } from "@/i18n/en";
import type { Words } from "./FindLabel";
import type { OpenedFind, OpenedParcel } from "./parcel";

export function guarantees({ parcels }: Messages, { untilEpic, untilLegendary }: OpenedParcel) {
  return [
    ...(untilEpic === null ? [] : [parcels.untilEpic(untilEpic)]),
    ...(untilLegendary === null ? [] : [parcels.untilLegendary(untilLegendary)]),
  ];
}

export function spokenFind({ parcels }: Messages, find: OpenedFind, { name }: Words) {
  const { rarity, isNew, rankedUp, rank, copies, copiesForNextRank } = find;
  const progress = () => {
    if (isNew) return parcels.isNew;
    if (rankedUp) return parcels.rank(rank);
    return copiesForNextRank === null ? parcels.complete : parcels.copies(copies, copiesForNextRank);
  };
  return `${name}, ${parcels.rarities[rarity]}, ${progress()}.`;
}
