import type { OpenedFind, OpenedParcel } from "@/game/parcels";
import type { Messages } from "@/i18n/en";
import type { Words } from "./FindLabel";

export function guarantees({ parcels }: Messages, { untilEpic, untilLegendary }: OpenedParcel) {
  return [
    ...(untilEpic === null ? [] : [parcels.untilEpic(untilEpic)]),
    ...(untilLegendary === null ? [] : [parcels.untilLegendary(untilLegendary)]),
  ];
}

export function spokenFind({ parcels }: Messages, find: OpenedFind, { name, line }: Words, isTold: boolean) {
  const { rarity, isNew, rankedUp, rank, copies, copiesForNextRank } = find;
  const progress = () => {
    if (isNew) return parcels.isNew;
    if (rankedUp) return parcels.rank(rank);
    return copiesForNextRank === null ? parcels.complete : parcels.copies(copies, copiesForNextRank);
  };
  return `${name}, ${parcels.rarities[rarity]}, ${progress()}.${isTold ? ` ${line}` : ""}`;
}
