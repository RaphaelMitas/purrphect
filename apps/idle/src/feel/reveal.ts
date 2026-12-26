import { observable } from "@purrphect/ui/lib/observable";
import { useSyncExternalStore } from "react";
import type { FollowerId } from "@/game/config";
import type { OpenedParcel } from "@/game/parcels";

export type Reveal =
  { opened: readonly [OpenedParcel, ...OpenedParcel[]]; broughtBy: FollowerId } | { room: FollowerId };

const reveal = observable<Reveal | null>(null);

const QUIET_AFTER_A_TAP_MS = 500;
const QUIET_AT_MOST_MS = 1500;
let closedAt = Number.NEGATIVE_INFINITY;
let quietUntil = closedAt;

const staysQuiet = () => {
  quietUntil = Math.min(Date.now() + QUIET_AFTER_A_TAP_MS, closedAt + QUIET_AT_MOST_MS);
};

export function showReveal(next: Reveal | null) {
  if (!next && reveal.read()) {
    closedAt = Date.now();
    staysQuiet();
  }
  reveal.write(next);
}

export function wasMeantForReveal() {
  const wasMeant = Date.now() < quietUntil;
  if (wasMeant) staysQuiet();
  return wasMeant;
}

export const revealShown = () => reveal.read() !== null;

export const useReveal = () => useSyncExternalStore(reveal.subscribe, reveal.read);
