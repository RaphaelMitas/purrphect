import type { FollowerId, FormId, PathId, PlaceId } from "@/game/config";

interface Named {
  name: string;
  line: string;
}

const demands = [
  "A slightly warmer box",
  "The same box, but bigger",
  "The old box back",
  "An open door",
  "The same door, closed",
  "Dinner at five",
  "Dinner at four, starting yesterday",
  "The food from the other bowl",
  "The other bowl",
  "Someone to watch her eat",
  "More privacy while eating",
  "Your chair",
  "Your other chair",
  "A patch of sun",
  "Less weather",
  "A longer Sunday",
  "A quieter vacuum cleaner",
  "No vacuum cleaner",
  "A meeting",
  "An apology for the meeting",
  "A glass, close to the edge",
  "Another glass",
  "A softer moon",
  "A second sun, for the other side",
  "Nothing. She forgot.",
];

export const en = {
  locale: "en",
  back: "Back",
  treats: (amount: string) => `${amount} treats`,
  perSecond: (amount: string) => `+${amount} per second`,
  each: (amount: string) => `+${amount} / s`,
  pet: "Pet Mimi",
  purr: "Purr",
  zoomies: (seconds: number) => `Zoomies! ${seconds} s`,
  level: (level: string) => `Lv ${level}`,

  tabs: { cat: "Cat", mimi: "Mimi", finds: "Finds" },
  somethingNew: (tab: string) => `${tab}, something new`,

  helpers: {
    title: "They have learned",
    line: (percent: number) =>
      `Your followers now buy levels and fulfil demands by themselves, whenever something costs at most ${percent}% of your treats.`,
    ownLine: "You can still buy everything yourself. Nobody will stop you.",
    tag: "Auto",
    tagLine: "This sign marks everyone who shops alone.",
    close: "Carry on",
  },

  buy: {
    amount: "How many to buy",
    milestone: "Next",
    max: "Max",
    levels: (levels: string) => `×${levels}`,
    label: (name: string, levels: string, cost: string) => `${name}, buy ${levels} for ${cost}`,
    toMilestone: (level: number) => `Doubles at level ${level}`,
  },

  followerShort: {
    mouse: "Mouse",
    pigeon: "Pigeon",
    raccoon: "Raccoon",
    human: "Human",
    dog: "Dog",
    rabbit: "Moon rabbit",
  } satisfies Record<FollowerId, string>,
  followers: {
    mouse: { name: "Mouse with a Plan", line: "It considered the alternatives." },
    pigeon: { name: "Courier Pigeon", line: "Delivers most of it." },
    raccoon: { name: "Night Shift Raccoon", line: "Please do not ask where it is from." },
    human: { name: "The Human", line: "Believes this is his house." },
    dog: { name: "Dog, Changed Sides", line: "Would rather not talk about it." },
    rabbit: { name: "Moon Rabbit", line: "Travelled 384,000 kilometres. Was not thanked." },
  } satisfies Record<FollowerId, Named>,

  forms: {
    kitten: { name: "Small Kitten", line: "She has done nothing so far. It is going well." },
    loaf: { name: "The Loaf", line: "The legs have been put away." },
    duvet: { name: "Blanket Mountain", line: "There is a cat in there. Probably." },
    household: { name: "The Landscape", line: "She now appears on maps." },
    scruff: {
      name: "Night Runner",
      line: "It is three in the morning. She is expected at the other end of the hall.",
    },
    lynx: { name: "Curtain Climber", line: "The curtain has been informed." },
    firemane: { name: "House Tiger", line: "Still not allowed outside." },
    oracle: { name: "Wall Watcher", line: "There is nothing there. She disagrees." },
    comet: { name: "Shadow with Eyes", line: "Turning on the light did not help." },
    eclipse: { name: "Moon Cat", line: "The tide now asks her first." },
  } satisfies Record<FormId, Named>,

  places: {
    alley: { name: "Back Alley", line: "Quiet area. Good boxes." },
    livingRoom: { name: "Someone's Living Room", line: "Nobody objected in time." },
    rooftop: { name: "The Rooftop", line: "Warm tiles. The neighbours are below." },
    hall: { name: "Hall of Cushions", line: "There are 400 cushions. She sits on the floor." },
    moon: { name: "The Moon", line: "Empty. Finally." },
    galaxy: { name: "The Galaxy", line: "It will do for now." },
  } satisfies Record<PlaceId, Named>,

  evolution: {
    will: "She will evolve",
    at: (amount: string) => `at ${amount} treats`,
    ready: "She is ready",
    go: "Evolve",
    finished: "Fully grown",
    finishedLine: "She has no further plans.",
    chooseTitle: "What will she become?",
    chooseLine: "Every path is right. She will not discuss it.",
    choose: (path: string) => `Choose ${path}`,
    paths: { cosy: "Cosy", wild: "Wild", mystic: "Mystic" } satisfies Record<PathId, string>,
    effects: {
      cosy: ({ away }: PathNumbers) => `Followers bring ${away}% more while you are away.`,
      wild: ({ pets, zoomies }: PathNumbers) => `Petting is worth ${pets} times as much, and Zoomies ${zoomies} times.`,
      mystic: ({ discount }: PathNumbers) => `Demands cost ${discount} times less.`,
    } satisfies Record<PathId, (numbers: PathNumbers) => string>,
  },

  album: {
    bonus: (percent: string) => `The album adds ${percent}% to everything.`,
    found: (found: number, all: number) => `Album: ${found} of ${all} forms`,
    unknown: "???",
    hint: (path: string, stage: number) => `Choose ${path}, evolve ${["once", "twice", "three times"][stage - 1]}.`,
    rank: (rank: number, ranks: number) => `Rank ${rank} of ${ranks}`,
    livesLeft: (lives: number) => (lives === 1 ? "Next star in 1 life" : `Next star in ${lives} lives`),
    cosmic: "Cosmic. She expected nothing less.",
  },

  reset: {
    before: "Now",
    after: "Then",
    power: (amount: string) => `${amount} Purr Power`,
    stars: (amount: string) => (amount === "1" ? "1 Star" : `${amount} Stars`),
    income: (factor: string) => `Income ×${factor}`,
    settling: (time: string) => `She has only just sat down. Allowed in ${time}`,
    sure: "All of it? There is no way back.",
    yes: "Yes, all of it",
    notYet: "Not yet",
    stays: "Stays",
    goes: "Goes",
    album: (forms: number) => (forms === 1 ? "Album, 1 form" : `Album, ${forms} forms`),
    places: (places: number) => (places === 1 ? "1 place" : `${places} places`),
    levels: (levels: string) => `${levels} follower levels`,
    allPower: "All Purr Power",
    mostPower: "Most Purr Power",
    demands: (demands: string) => (demands === "1" ? "1 demand" : `${demands} demands`),
  },

  nextLife: {
    title: "Next Life",
    line: "Everything off the table, then again, stronger.",
    go: "Off the table",
    needs: (power: string, needed: string) => `${power} of ${needed} Purr Power`,
    begun: { name: "Next Life", line: "It was in the way." },
  },

  newUniverse: {
    title: "New Universe",
    line: "The universe goes off the table too. A slower start than today, but the Stars make up for it.",
    bulk: "From the first Star on, followers buy as many levels at once as they like.",
    go: "Off with the universe",
    needs: (treats: string) => `The next Star needs ${treats} treats in one life`,
    begun: { name: "New Universe", line: "The old one had a draught." },
  },

  demand: {
    title: "She demands:",
    again: (demand: string) => `Again: ${demand.charAt(0).toLowerCase()}${demand.slice(1)}`,
    effect: "Doubles everything.",
    payable: "You can pay for this now.",
    fulfil: "Fulfil",
    list: demands,
  },

  away: {
    title: "While you were away",
    line: (time: string) => `You were gone for ${time}. She did not notice.`,
    brought: (amount: string) => `Your followers brought ${amount} treats.`,
    collect: "Good cat",
    time: ({ days, hours, minutes }: Duration) =>
      days > 0 ? `${days} d ${hours} h` : hours > 0 ? `${hours} h ${minutes} min` : `${minutes} min`,
  },

  trouble: {
    newerTitle: "Update needed",
    newerLine: "This save comes from a newer version of the game. Nothing is changed or saved until you update.",
    damagedTitle: "She knocked your save off the table",
    damagedLine: "Your saved game could not be read, and neither could the backups. A copy was kept. You start again.",
    startAgain: "Start again",
  },

  settings: {
    title: "Settings",
    sound: "Sound",
    haptics: "Vibration",
    language: "Language",
    system: "System",
    on: "On",
    off: "Off",
  },
};

export interface PathNumbers {
  away: number;
  pets: number;
  zoomies: number;
  discount: number;
}

export interface Duration {
  days: number;
  hours: number;
  minutes: number;
}

export type Messages = typeof en;
