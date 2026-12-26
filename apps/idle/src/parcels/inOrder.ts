import { rarities } from "@/game/config";
import type { OpenedFind, OpenedParcel } from "@/game/parcels";

const byRarity = (a: OpenedFind, b: OpenedFind) => rarities.indexOf(a.rarity) - rarities.indexOf(b.rarity);

export function findsInOrder(parcels: readonly OpenedParcel[]): OpenedFind[] {
  const finds = parcels.flatMap((parcel) => parcel.finds);
  return parcels.length > 1 ? finds.sort(byRarity) : finds;
}
