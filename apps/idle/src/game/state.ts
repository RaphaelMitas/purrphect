import { type Big, ZERO } from "./big";
import { config, type FindId, type FollowerId, type FormId, type PathId } from "./config";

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
  tricks: string[];
  oldPath: PathId | null;
  secondsWithoutPet: number;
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
  seed: number;
  finds: Record<string, number>;
  findsBesideHer: FindId[];
  unseen: FindId[][];
  parcelInSeconds: number;
  parcelsWaiting: number;
  parcelsOpened: number;
  discoveriesGranted: number;
  sinceEpic: number;
  sinceLegendary: number;
  learned: string[];
  worn: string[];
  favourite: FollowerId;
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
  tricks: [],
  oldPath: null,
  secondsWithoutPet: 0,
});

export const newGame = (now: number, seed: number): GameState => ({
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
    seed,
    finds: {},
    findsBesideHer: [],
    unseen: [],
    parcelInSeconds: config.parcels.firstAfterSeconds,
    parcelsWaiting: 0,
    parcelsOpened: 0,
    discoveriesGranted: 0,
    sinceEpic: 0,
    sinceLegendary: 0,
    learned: [],
    worn: [],
    favourite: "mouse",
  },
});
