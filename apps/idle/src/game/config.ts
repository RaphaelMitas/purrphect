export const followerIds = ["mouse", "pigeon", "raccoon", "human", "dog", "rabbit"] as const;
export type FollowerId = (typeof followerIds)[number];

export const pathIds = ["cosy", "wild", "mystic"] as const;
export type PathId = (typeof pathIds)[number];

export const formIds = [
  "kitten",
  "loaf",
  "duvet",
  "household",
  "scruff",
  "lynx",
  "firemane",
  "oracle",
  "comet",
  "eclipse",
] as const;
export type FormId = (typeof formIds)[number];

export const placeIds = ["alley", "livingRoom", "rooftop", "hall", "moon", "galaxy"] as const;
export type PlaceId = (typeof placeIds)[number];

type Follower = {
  cost: number;
  treatsPerSecond: number;
  payoutSeconds: number;
  needs: { lives: number; place: PlaceId };
};

const HOUR = 3600;
const DAY = 24 * HOUR;

export const config = {
  followers: {
    mouse: { cost: 15, treatsPerSecond: 1, payoutSeconds: 1, needs: { lives: 0, place: "alley" } },
    pigeon: { cost: 200, treatsPerSecond: 3, payoutSeconds: 3, needs: { lives: 0, place: "alley" } },
    raccoon: { cost: 3e4, treatsPerSecond: 50, payoutSeconds: 6, needs: { lives: 0, place: "alley" } },
    human: { cost: 2e7, treatsPerSecond: 3e3, payoutSeconds: 15, needs: { lives: 0, place: "alley" } },
    dog: { cost: 1e11, treatsPerSecond: 6e4, payoutSeconds: 30, needs: { lives: 1, place: "alley" } },
    rabbit: { cost: 1e16, treatsPerSecond: 1e7, payoutSeconds: 60, needs: { lives: 1, place: "moon" } },
  } satisfies Record<FollowerId, Follower>,
  followerCostGrowth: 1.1,
  milestones: { first: 10, every: 25, doubledEvery: 100, multiplier: 2 },
  demand: { cost: 2.5e4, costGrowth: 100, multiplier: 2 },
  petting: { treats: 1, secondsOfIncome: 0.03, maxPerSecond: 8 },
  zoomies: { purrNeeded: 100, seconds: 20, multiplier: 3 },
  paths: {
    cosy: { awayMultiplier: 2.25 },
    wild: { petStrength: 3, zoomiesMultiplier: 5 },
    mystic: { demandDiscount: 8 },
  },
  forms: {
    kitten: { path: null, stage: 0 },
    loaf: { path: "cosy", stage: 1 },
    duvet: { path: "cosy", stage: 2 },
    household: { path: "cosy", stage: 3 },
    scruff: { path: "wild", stage: 1 },
    lynx: { path: "wild", stage: 2 },
    firemane: { path: "wild", stage: 3 },
    oracle: { path: "mystic", stage: 1 },
    comet: { path: "mystic", stage: 2 },
    eclipse: { path: "mystic", stage: 3 },
  } satisfies Record<FormId, { path: PathId | null; stage: number }>,
  evolution: {
    multiplier: 2,
    firstLifeGoals: [1.2e5, 2e9, 2e13],
    laterGoals: [6e7, 1e9, 7e9],
    youngLifeDiscount: { digits: 5, lostPerStartDigit: 0.6 },
    digitsForHigherLevels: 2.4,
  },
  album: { livesForRank: [1, 5, 15, 35], bonusPerRank: 0.05 },
  nextLife: {
    treatsPerPower: 4e10,
    powerExponent: 1 / 3,
    bonusPerPower: 0.1,
    firstPower: 20,
    minPowerGrowth: 1.5,
    minSeconds: 20 * 60,
  },
  universe: { firstStarDigits: 20, digitsPerStar: 6, powerDigitsLost: 3 },
  autoBuy: { everySeconds: 1, shareOfTreats: 0.05, lives: 1, levelsPerTurn: 10, demandsPerTurn: 1, bulkStars: 1 },
  places: {
    alley: 0,
    livingRoom: 1e5,
    rooftop: 1e10,
    hall: 1e14,
    moon: 1e18,
    galaxy: 1e30,
  } satisfies Record<PlaceId, number>,
  away: [
    { seconds: 12 * HOUR, share: 1 },
    { seconds: 7 * DAY - 12 * HOUR, share: 0.2 },
  ],
  wrongClockSeconds: DAY,
};
