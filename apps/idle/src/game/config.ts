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

export const pairIds = ["crumbs", "backDoor", "chase"] as const;
export type PairId = (typeof pairIds)[number];

export const trickIds = ["sunbeam", "kneading", "longLunch", "impulseBuyer", "favourite", "oldHabits"] as const;
export type TrickId = (typeof trickIds)[number];

export const rarities = ["common", "rare", "epic", "legendary"] as const;
export type Rarity = (typeof rarities)[number];

export const findIds = {
  common: [
    "mouse/button",
    "mouse/crumb",
    "mouse/thimble",
    "mouse/cork",
    "pigeon/crust",
    "pigeon/busTicket",
    "pigeon/paperClip",
    "pigeon/feather",
    "raccoon/tinCan",
    "raccoon/leftShoe",
    "raccoon/bottleCap",
    "raccoon/halfAPizza",
    "human/sock",
    "human/pen",
    "human/mug",
    "human/remoteControl",
    "dog/stick",
    "dog/tennisBall",
    "dog/otherStick",
    "dog/lead",
    "rabbit/moonPebble",
    "rabbit/riceCake",
    "rabbit/carrot",
    "rabbit/smallFlag",
  ],
  rare: [
    "mouse/tinyUmbrella",
    "mouse/keyToNothing",
    "pigeon/someonesLetter",
    "pigeon/weatherVane",
    "raccoon/gardenGnome",
    "raccoon/toaster",
    "human/readingGlasses",
    "human/housePlant",
    "dog/bone",
    "dog/postmansHat",
    "rabbit/astronautsGlove",
    "rabbit/smallCrater",
  ],
  epic: [
    "mouse/dollsArmchair",
    "pigeon/streetSign",
    "raccoon/shoppingTrolley",
    "human/goodChair",
    "dog/kennel",
    "rabbit/satellite",
  ],
  legendary: [
    "mouse/entireCheese",
    "pigeon/stationClock",
    "raccoon/safe",
    "human/catTree",
    "dog/largerStick",
    "rabbit/spareMoon",
  ],
} as const satisfies Record<Rarity, readonly `${FollowerId}/${string}`[]>;
export type FindId = (typeof findIds)[Rarity][number];

type Follower = {
  cost: number;
  treatsPerSecond: number;
  needs: { lives: number; place: PlaceId };
};

type AwayPhase = { seconds: number; share: number };

const HOUR = 3600;
const DAY = 24 * HOUR;

export const config = {
  followers: {
    mouse: { cost: 15, treatsPerSecond: 1, needs: { lives: 0, place: "alley" } },
    pigeon: { cost: 400, treatsPerSecond: 3, needs: { lives: 0, place: "alley" } },
    raccoon: { cost: 1.2e5, treatsPerSecond: 80, needs: { lives: 0, place: "alley" } },
    human: { cost: 1.4e8, treatsPerSecond: 3e3, needs: { lives: 0, place: "alley" } },
    dog: { cost: 5e12, treatsPerSecond: 1.5e5, needs: { lives: 1, place: "alley" } },
    rabbit: { cost: 1.5e18, treatsPerSecond: 1.5e7, needs: { lives: 1, place: "moon" } },
  } satisfies Record<FollowerId, Follower>,
  followerCostGrowth: 1.1,
  roles: {
    mousePerOtherKind: 1.5,
    pigeonDiscount: 2,
    raccoonAway: 10,
    humanPatsPerSecond: 1,
    dogNeighbours: 2,
    rabbitZoomiesSeconds: 10,
  },
  pairs: {
    level: 25,
    chaseMultiplier: 2,
    animals: {
      crumbs: ["mouse", "pigeon"],
      backDoor: ["raccoon", "human"],
      chase: ["dog", "rabbit"],
    } satisfies Record<PairId, FollowerId[]>,
  },
  milestones: { first: 10, every: 25, doubledEvery: 100, multiplier: 2 },
  demand: { cost: 1e5, costGrowth: 100, multiplier: 2 },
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
    firstLifeGoals: [1.5e5, 5e9, 6e13],
    startingGoalDigits: [6, 10, 11.7],
    shareOfLife: [0.1, 0.4, 0.75],
    learning: 0.5,
    digitsLostWhenMissed: 0.7,
    smallestStepDigits: 0.3,
  },
  album: { livesForRank: [1, 5, 15, 35] },
  tricks: {
    mostWorn: 2,
    opensAfterLives: 1,
    ranksForNext: [4, 4, 5, 5, 5, 5],
    sunbeam: { secondsWithoutPet: 10, multiplier: 2 },
    kneading: { multiplier: 2 },
    longLunch: { seconds: HOUR, share: 7 },
    impulseBuyer: { discount: 2 },
    favourite: { multiplier: 3, others: 0.75 },
    oldHabits: { shareOfGift: 0.5 },
  },
  parcels: {
    firstAfterSeconds: 10 * 60,
    everySeconds: 6 * HOUR,
    mostWaiting: 3,
    first: ["mouse/button", "mouse/crumb", "mouse/dollsArmchair"] satisfies FindId[],
    discoveries: {
      forms: ["duvet", "household", "lynx", "firemane", "comet", "eclipse"] satisfies FormId[],
      places: ["hall", "moon", "galaxy"] satisfies PlaceId[],
    },
    rareChance: 0.2,
    lastFind: { epic: 0.24, legendary: 0.06 },
    guaranteedWithin: { epic: 8, legendary: 30 },
  },
  finds: {
    copiesForRank: {
      common: [1, 4, 12, 30],
      rare: [1, 4, 12, 35],
      epic: [1, 3, 8, 16],
      legendary: [1, 2, 3, 5],
    } satisfies Record<Rarity, number[]>,
    onceHireable: ["dog", "rabbit"] satisfies FollowerId[],
    placesBesideHer: 2,
    bonusForRank: [0.02, 0.01, 0.005, 0.005],
    bonusFactor: { common: 1, rare: 2, epic: 4, legendary: 8 } satisfies Record<Rarity, number>,
  },
  rooms: {
    opensAfterParcels: { pigeon: 12, mouse: 20, raccoon: 32, human: 48, dog: 66, rabbit: 88 } satisfies Record<
      FollowerId,
      number
    >,
    roleFactor: 2,
    secondsPaidPerDemand: 300,
    strongerZoomies: 2,
  },
  nextLife: {
    treatsPerPower: 1.5e10,
    powerExponent: 1 / 3,
    bonusPerPower: 0.2,
    firstPower: 20,
    minPowerGrowth: 1.2,
    minSeconds: 20 * 60,
  },
  universe: { firstStarDigits: 23, digitsPerStar: 6, powerDigitsLost: 3 },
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
  ] satisfies [AwayPhase, ...AwayPhase[]],
  wrongClockSeconds: DAY,
};
