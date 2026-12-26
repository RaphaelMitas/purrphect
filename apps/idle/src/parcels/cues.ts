import { type ParcelSound, parcelSounds } from "@/feel/parcelSounds";
import { touches } from "@/feel/touches";
import type { Cue } from "./timing";

const TOUCHES: Record<ParcelSound, keyof typeof touches | null> = {
  land: "buy",
  rip: "pet",
  give: "milestone",
  slide: null,
  turn: "buy",
  turnHigher: "buy",
  hintEpic: "pet",
  hintEpicLong: "pet",
  hintLegendary: "pet",
  hintLegendaryLong: "pet",
  revealRare: "milestone",
  revealEpic: "great",
  revealLegendary: "evolve",
  copy: "pet",
  rank: "buy",
  hop: "milestone",
};

export function feelCue(cue: Cue) {
  if (cue === "shown" || cue === "boxing" || cue === "done") return;
  parcelSounds()[cue]();
  const touch = TOUCHES[cue];
  if (touch) touches[touch]();
}
