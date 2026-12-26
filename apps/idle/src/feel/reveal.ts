import { observable } from "@purrphect/ui/lib/observable";
import { useSyncExternalStore } from "react";
import type { FollowerId } from "@/game/config";
import type { OpenedParcel } from "@/game/parcels";

export type Reveal =
  { opened: readonly [OpenedParcel, ...OpenedParcel[]]; broughtBy: FollowerId } | { room: FollowerId };

const reveal = observable<Reveal | null>(null);

export const showReveal = reveal.write;

export const revealShown = () => reveal.read() !== null;

export const useReveal = () => useSyncExternalStore(reveal.subscribe, reveal.read);
