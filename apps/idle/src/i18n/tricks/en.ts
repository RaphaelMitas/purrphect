import type { TrickId } from "@/game/config";

const ranks = (count: number) => (count === 1 ? "1 rank" : `${count} ranks`);

export interface TrickNumbers {
  seconds: number;
  basking: number;
  kneading: number;
  lunchHours: number;
  discount: number;
  favourite: number;
  others: string;
  kept: number;
}

export const tricks = {
  title: "Tricks",
  sides: "What to look at",
  arrived: { name: "She Could Learn Something", line: "She will not ask. Look under Mimi." },

  toSpend: (count: number) => `${ranks(count)} to spend`,
  nextCosts: (price: number) => `The next Trick costs ${price}.`,
  allLearned: "She knows every Trick. She always did.",
  whereRanksComeFrom: "Living in her forms earns ranks.",

  thisLife: "This life",
  nextLife: "Next life",
  nothing: "Nothing",
  changesCountLater: "Changes count from the next life on.",
  startsLater: "This life stays as it is. The change comes with the next.",
  clash: "Sunbeam waits until you stop petting, Kneading needs you to go on. Together they do half. She does not mind.",

  teach: (price: number) => `Teach her for ${ranks(price)}`,
  ranksMissing: (price: number, missing: number) => `Costs ${ranks(price)}, ${missing} missing`,
  wear: "Wear from the next life",
  takeOff: "Leave off next life",
  onlySoMany: (most: number) => `She wears ${most} at most. More would look like effort.`,
  learned: (count: number) => (count === 1 ? "1 Trick" : `${count} Tricks`),
  wearsNow: (names: string) => `She wears ${names}`,
  willWear: (names: string) => `Next life she wears: ${names}.`,
  willWearNothing: "Next life she wears no Trick.",
  roomForMore: "There is room for one she knows.",

  each: {
    sunbeam: { name: "Sunbeam", line: "It moves. She follows. That is her exercise." },
    kneading: { name: "Kneading", line: "Nobody knows what she is making." },
    longLunch: { name: "Long Lunch", line: "It began before noon." },
    impulseBuyer: { name: "Impulse Buyer", line: "She regrets nothing. She has not looked yet." },
    favourite: { name: "The Favourite", line: "She has no favourites. This one." },
    oldHabits: { name: "Old Habits", line: "She used to live differently. She mentions it." },
  } satisfies Record<TrickId, { name: string; line: string }>,
  effects: {
    sunbeam: ({ seconds, basking }) =>
      `While you watch and have not petted her for ${seconds} s, everyone brings\u00a0×${basking}.`,
    kneading: ({ kneading }) => `While you keep petting her, everyone brings\u00a0×${kneading}.`,
    longLunch: ({ lunchHours }) => `The first hour you are away counts as ${lunchHours} hours.`,
    impulseBuyer: ({ discount }) => `During Zoomies, animals and demands cost only\u00a01/${discount}.`,
    favourite: ({ favourite, others }) => `One animal of your choice brings\u00a0×${favourite}, the others ×${others}.`,
    oldHabits: ({ kept }) =>
      `She keeps ${kept}% of what the path of her last life gave. It only counts on a different path.`,
  } satisfies Record<TrickId, (numbers: TrickNumbers) => string>,

  sunbeam: { on: "The sun is on her right now.", in: (seconds: number) => `The sun arrives in ${seconds} s.` },
  habits: {
    remembers: (path: string) => `In this life she remembers: ${path}.`,
    willRemember: (path: string) => `In the next life she would remember: ${path}.`,
    nothingToRemember: "She took no path last life. There is nothing to remember.",
  },
  favourite: {
    title: "Who is the favourite?",
    choose: "Choose the favourite",
    anytime: "You can change your mind at any time. It counts at once.",
    countsLater: "This counts as soon as she wears The Favourite. You can change your mind at any time.",
    effect: (now: string, away: string) => `Income ×${now}, while you are away ×${away}`,
  },
};
