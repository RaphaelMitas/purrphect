import { type Big, ZERO } from "./big";
import { config, type FollowerId, type FormId } from "./config";

export type Life = {
  treats: Big;
  treatsThisLife: Big;
  followers: Record<FollowerId, number>;
  demands: number;
  form: FormId;
  secondsThisLife: number;
  secondsWatched: number;
  evolvedAtSeconds: number[];
  strengthAtBirth: number;
  purr: number;
  zoomiesSeconds: number;
  autoBuyInSeconds: number;
};

export type Forever = {
  treatsThisUniverse: Big;
  treatsEver: Big;
  livesAsForm: Record<FormId, number>;
  purrPower: Big;
  stars: number;
  livesFinished: number;
  goalDigits: number[];
  petsAllowed: number;
  seenAt: number;
};

export type GameState = { life: Life; forever: Forever };

export const newLife = (mice: number): Life => ({
  treats: ZERO,
  treatsThisLife: ZERO,
  followers: { mouse: mice, pigeon: 0, raccoon: 0, human: 0, dog: 0, rabbit: 0 },
  demands: 0,
  form: "kitten",
  secondsThisLife: 0,
  secondsWatched: 0,
  evolvedAtSeconds: [],
  strengthAtBirth: 0,
  purr: 0,
  zoomiesSeconds: 0,
  autoBuyInSeconds: config.autoBuy.everySeconds,
});

export const newGame = (now: number): GameState => ({
  life: newLife(0),
  forever: {
    treatsThisUniverse: ZERO,
    treatsEver: ZERO,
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
    goalDigits: config.evolution.startingGoalDigits,
    petsAllowed: config.petting.maxPerSecond,
    seenAt: now,
  },
});
