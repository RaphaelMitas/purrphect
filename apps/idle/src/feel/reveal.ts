import { observable } from "@purrphect/ui/lib/observable";
import { useSyncExternalStore } from "react";
import type { FollowerId } from "@/game/config";
import type { OpenedParcel } from "@/game/parcels";

export type Reveal =
  { opened: readonly [OpenedParcel, ...OpenedParcel[]]; broughtBy: FollowerId } | { room: FollowerId };

const reveal = observable<Reveal | null>(null);

const QUIET_MS = 500;
let quietUntil = 0;

const staysQuiet = () => {
  quietUntil = Date.now() + QUIET_MS;
};

export function showReveal(next: Reveal | null) {
  if (!next && reveal.read()) staysQuiet();
  reveal.write(next);
}

export function wasMeantForReveal() {
  const wasMeant = Date.now() < quietUntil;
  if (wasMeant) staysQuiet();
  return wasMeant;
}

export const revealShown = () => reveal.read() !== null;

export const useReveal = () => useSyncExternalStore(reveal.subscribe, reveal.read);
