import copy from "../../assets/sounds/parcel/copy.wav";
import give from "../../assets/sounds/parcel/give.wav";
import hintEpic from "../../assets/sounds/parcel/hintEpic.wav";
import hintEpicLong from "../../assets/sounds/parcel/hintEpicLong.wav";
import hintLegendary from "../../assets/sounds/parcel/hintLegendary.wav";
import hintLegendaryLong from "../../assets/sounds/parcel/hintLegendaryLong.wav";
import hop from "../../assets/sounds/parcel/hop.wav";
import land from "../../assets/sounds/parcel/land.wav";
import rank from "../../assets/sounds/parcel/rank.wav";
import revealEpic from "../../assets/sounds/parcel/revealEpic.wav";
import revealLegendary from "../../assets/sounds/parcel/revealLegendary.wav";
import revealRare from "../../assets/sounds/parcel/revealRare.wav";
import rip1 from "../../assets/sounds/parcel/rip1.wav";
import rip2 from "../../assets/sounds/parcel/rip2.wav";
import rip3 from "../../assets/sounds/parcel/rip3.wav";
import slide from "../../assets/sounds/parcel/slide.wav";
import turn from "../../assets/sounds/parcel/turn.wav";
import turnHigher from "../../assets/sounds/parcel/turnHigher.wav";
import { pool } from "./sounds";

function inTurn(...plays: (() => void)[]) {
  let next = 0;
  return () => plays[next++ % plays.length]?.();
}

const load = () => ({
  land: pool(land, 1),
  rip: inTurn(pool(rip1, 1), pool(rip2, 1), pool(rip3, 1)),
  give: pool(give, 1),
  slide: pool(slide, 3),
  turn: pool(turn, 2),
  turnHigher: pool(turnHigher, 2),
  hintEpic: pool(hintEpic, 1),
  hintEpicLong: pool(hintEpicLong, 1),
  hintLegendary: pool(hintLegendary, 1),
  hintLegendaryLong: pool(hintLegendaryLong, 1),
  revealRare: pool(revealRare, 1),
  revealEpic: pool(revealEpic, 1),
  revealLegendary: pool(revealLegendary, 1),
  copy: pool(copy, 2),
  rank: pool(rank, 2),
  hop: pool(hop, 1),
});

export type ParcelSound = keyof ReturnType<typeof load>;

let loaded: ReturnType<typeof load> | null = null;

export function parcelSounds() {
  loaded ??= load();
  return loaded;
}
