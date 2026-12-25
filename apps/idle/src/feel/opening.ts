import { observable } from "@purrphect/ui/lib/observable";
import { useSyncExternalStore } from "react";
import type { FollowerId } from "@/game/config";
import type { OpenedParcel } from "@/game/parcels";

export interface Opening {
  opened: readonly [OpenedParcel, ...OpenedParcel[]];
  broughtBy: FollowerId;
}

const opening = observable<Opening | null>(null);

export const showOpening = opening.write;

export const openingShown = () => opening.read() !== null;

export const useOpening = () => useSyncExternalStore(opening.subscribe, opening.read);
