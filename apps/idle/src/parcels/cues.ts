import { sounds } from "@/feel/sounds";
import { touches } from "@/feel/touches";
import type { Cue } from "./timing";

const FEELS: Record<Cue, { sound?: keyof typeof sounds; touch?: keyof typeof touches }> = {
  land: { sound: "parcelLands", touch: "buy" },
  rip: { sound: "parcelRips", touch: "pet" },
  give: { sound: "parcelGives", touch: "milestone" },
  slide: { sound: "cardSlides" },
  turn: { sound: "cardTurns", touch: "buy" },
  turnHigher: { sound: "cardTurnsHigher", touch: "buy" },
  hintEpic: { sound: "epicWaits", touch: "pet" },
  hintLegendary: { sound: "legendaryWaits", touch: "pet" },
  revealRare: { sound: "rareShows", touch: "milestone" },
  revealEpic: { sound: "epicShows", touch: "great" },
  revealLegendary: { sound: "legendaryShows", touch: "evolve" },
  copy: { sound: "copyCounts", touch: "pet" },
  rank: { sound: "findRanksUp", touch: "buy" },
  shown: {},
  hop: { sound: "mimiLandsInBox", touch: "milestone" },
  done: {},
};

export function feelCue(cue: Cue) {
  const { sound, touch } = FEELS[cue];
  if (sound) sounds[sound]();
  if (touch) touches[touch]();
}
