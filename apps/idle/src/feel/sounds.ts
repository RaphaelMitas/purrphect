import { createAudioPlayer, setAudioModeAsync } from "expo-audio";
import { Platform } from "react-native";
import { switches } from "@/store/settings";
import buy from "../../assets/sounds/buy.wav";
import evolve from "../../assets/sounds/evolve.wav";
import milestone from "../../assets/sounds/milestone.wav";
import nextLife from "../../assets/sounds/nextLife.wav";
import pet from "../../assets/sounds/pet.wav";
import purr from "../../assets/sounds/purr.wav";
import welcome from "../../assets/sounds/return.wav";
import zoomies from "../../assets/sounds/zoomies.wav";

export function pool(source: number, voices: number) {
  const players = Array.from({ length: voices }, () => createAudioPlayer(source));
  let next = 0;
  return () => {
    const player = players[next++ % players.length];
    if (!player || !switches.sound.read()) return;
    player.seekTo(0).catch(console.error);
    player.play();
  };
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
};

export function mixWithOtherAudio() {
  setAudioModeAsync({ playsInSilentMode: Platform.OS === "android", interruptionMode: "mixWithOthers" }).catch(
    console.error,
  );
}
