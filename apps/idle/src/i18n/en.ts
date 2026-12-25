import type { FollowerId, FormId, PathId, PlaceId } from "@/game/config";
import type { TimeUnits } from "./timeAway";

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
  "A second sun, for her other side",
  "Nothing. She forgot.",
];

const treats = (amount: string) => (amount === "1" ? "1 treat" : `${amount} treats`);

export const en = {
  locale: "en",
  back: "Back",
  treats,
  perSecond: (amount: string) => `+${amount} per second`,
  each: (amount: string) => `+${amount} / s`,
  pet: "Pet Mimi",
  purr: "Purr",
  zoomies: (seconds: number) => `Zoomies! ${seconds} s`,
  level: (level: string) => `Lv ${level}`,

  tabs: { cat: "Cat", demands: "Demands" },

  buy: {
    amount: "How many to buy",
    milestone: "Next",
    max: "Max",
    levels: (levels: string) => `×${levels}`,
    label: (name: string, levels: string, cost: string) => `${name}, buy ${levels} for ${cost}`,
    toMilestone: (multiplier: number, level: number) => `×${multiplier} at level ${level}`,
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
    firemane: { name: "Living Room Tiger", line: "Still not allowed outside." },
    oracle: { name: "Wall Watcher", line: "There is nothing there. She disagrees." },
    comet: { name: "Shadow with Eyes", line: "Turning on the light did not help." },
    eclipse: { name: "Moon Cat", line: "The tide now asks her first." },
  } satisfies Record<FormId, Named>,

  places: {
    alley: { name: "Back Alley", line: "Quiet area. Good boxes." },
    livingRoom: { name: "Someone's Living Room", line: "Nobody objected in time." },
    rooftop: { name: "The Rooftop", line: "Warm tiles. The neighbours are beneath her." },
    hall: { name: "Hall of Cushions", line: "There are 400 cushions. She sits on the floor." },
    moon: { name: "The Moon", line: "Empty. Finally." },
    galaxy: { name: "The Galaxy", line: "It will do for now." },
  } satisfies Record<PlaceId, Named>,

  evolution: {
    will: "She will evolve",
    at: (amount: string) => `at ${treats(amount)}`,
    ready: "She is ready",
    go: "Evolve",
    busy: "She is busy",
    busyLine: "Do not rush her.",
    finished: "Fully grown",
    finishedLine: "She has no further plans.",
    chooseTitle: "What will she become?",
    chooseLine: "Every path is right. She will not discuss it.",
    choose: (path: string) => `Choose ${path}`,
    chooseFirst: "Pick one. She will wait.",
    become: (form: string) => `Become ${form}`,
    later: "Later",
    paths: { cosy: "Cosy", wild: "Wild", mystic: "Mystic" } satisfies Record<PathId, string>,
    effects: {
      cosy: ({ away }: PathNumbers) => `Followers bring ${away}% more while you are away.`,
      wild: ({ pets, usualZoomies, zoomies }: PathNumbers) =>
        `Petting is worth ${pets} times as much, and Zoomies go from ×${usualZoomies} to ×${zoomies}.`,
      mystic: ({ discount }: PathNumbers) => `Demands cost only 1/${discount}.`,
    } satisfies Record<PathId, (numbers: PathNumbers) => string>,
  },

  demand: {
    title: "She demands:",
    again: (demand: string) => `Again: ${demand}`,
    effect: (multiplier: number) => `×${multiplier} on everything.`,
    fulfilled: (count: string) => `Fulfilled so far: ${count}`,
    fulfil: "Give in",
    list: demands,
  },

  away: {
    title: "While you were away",
    line: (time: string) => `You were gone for ${time}. She did not notice.`,
    brought: (amount: string) => `Your followers brought ${treats(amount)}.`,
    collect: "Good cat",
    units: {
      days: (count: number) => `${count} d`,
      hours: (count: number) => `${count} h`,
      minutes: (count: number) => `${count} min`,
    } satisfies TimeUnits,
  },

  trouble: {
    newer: {
      title: "Update needed",
      line: "This save comes from a newer version of the game. Nothing is changed or saved until you update.",
    },
    unreachable: {
      title: "She is sitting on your save",
      line: "Your saved game cannot be opened right now. Nothing was changed. Close the game, free some storage and open it again.",
    },
    damaged: {
      title: "She knocked your save off the table",
      line: "Your saved game could not be read, and neither could the backups. A copy was kept. You start again.",
    },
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
  usualZoomies: number;
  zoomies: number;
  discount: number;
}

export type Messages = typeof en;
