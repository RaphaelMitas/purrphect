import { createAudioPlayer, setAudioModeAsync } from "expo-audio";
import { switches } from "@/store/settings";
import buy from "../../assets/sounds/buy.wav";
import evolve from "../../assets/sounds/evolve.wav";
import milestone from "../../assets/sounds/milestone.wav";
import nextLife from "../../assets/sounds/nextLife.wav";
import copy from "../../assets/sounds/parcel/copy.wav";
import give from "../../assets/sounds/parcel/give.wav";
import hintEpic from "../../assets/sounds/parcel/hintEpic.wav";
import hintLegendary from "../../assets/sounds/parcel/hintLegendary.wav";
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
import pet from "../../assets/sounds/pet.wav";
import purr from "../../assets/sounds/purr.wav";
import welcome from "../../assets/sounds/return.wav";
import zoomies from "../../assets/sounds/zoomies.wav";

function pool(source: number, voices: number) {
  const players = Array.from({ length: voices }, () => createAudioPlayer(source));
  let next = 0;
  return () => {
    const player = players[next++ % players.length];
    if (!player || !switches.sound.read()) return;
    player.seekTo(0).catch(console.error);
    player.play();
  };
}

function inTurn(...plays: (() => void)[]) {
  let next = 0;
  return () => plays[next++ % plays.length]?.();
}

export const sounds = {
  pet: pool(pet, 4),
  purr: pool(purr, 1),
  buy: pool(buy, 3),
  milestone: pool(milestone, 2),
  zoomies: pool(zoomies, 1),
  evolve: pool(evolve, 1),
  nextLife: pool(nextLife, 1),
  welcome: pool(welcome, 1),
  parcelLands: pool(land, 1),
  parcelRips: inTurn(pool(rip1, 2), pool(rip2, 2), pool(rip3, 2)),
  parcelGives: pool(give, 1),
  cardSlides: pool(slide, 3),
  cardTurns: pool(turn, 2),
  cardTurnsHigher: pool(turnHigher, 2),
  epicWaits: pool(hintEpic, 1),
  legendaryWaits: pool(hintLegendary, 1),
  rareShows: pool(revealRare, 1),
  epicShows: pool(revealEpic, 1),
  legendaryShows: pool(revealLegendary, 1),
  copyCounts: pool(copy, 2),
  findRanksUp: pool(rank, 2),
  mimiLandsInBox: pool(hop, 1),
};

export function mixWithOtherAudio() {
  setAudioModeAsync({ playsInSilentMode: false, interruptionMode: "mixWithOthers" }).catch(console.error);
}
