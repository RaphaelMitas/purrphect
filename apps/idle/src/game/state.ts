import { type Big, ZERO } from "./big";
import { config, type FollowerId, type FormId } from "./config";

export type GameState = {
  treats: Big;
  treatsThisLife: Big;
  treatsThisUniverse: Big;
  treatsEver: Big;
  followers: Record<FollowerId, number>;
  demands: number;
  form: FormId;
  livesAsForm: Record<FormId, number>;
  purrPower: Big;
  stars: number;
  livesFinished: number;
  secondsThisLife: number;
  purr: number;
  zoomiesSeconds: number;
  petsAllowed: number;
  autoBuyInSeconds: number;
  seenAt: number;
};

export const newGame = (now: number): GameState => ({
  treats: ZERO,
  treatsThisLife: ZERO,
  treatsThisUniverse: ZERO,
  treatsEver: ZERO,
  followers: { mouse: 0, pigeon: 0, raccoon: 0, human: 0, dog: 0, rabbit: 0 },
  demands: 0,
  form: "kitten",
  livesAsForm: {
    kitten: 1,
    loaf: 0,
    duvet: 0,
    household: 0,
    scruff: 0,
    lynx: 0,
    firemane: 0,
    oracle: 0,
    comet: 0,
    eclipse: 0,
  },
  purrPower: ZERO,
  stars: 0,
  livesFinished: 0,
  secondsThisLife: 0,
  purr: 0,
  zoomiesSeconds: 0,
  petsAllowed: config.petting.maxPerSecond,
  autoBuyInSeconds: config.autoBuy.everySeconds,
  seenAt: now,
});
