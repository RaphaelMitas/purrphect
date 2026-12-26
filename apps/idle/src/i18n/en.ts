import type { FollowerId, FormId, PairId, PathId, PlaceId, Rarity } from "@/game/config";
import { finds } from "./finds/en";
import type { TimeUnits } from "./timeAway";
import { tricks } from "./tricks/en";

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

const WORDS: Record<number, string> = { 2: "two", 3: "three", 4: "four" };

export const en = {
  locale: "en",
  finds,
  tricks,
  back: "Back",
  treats,
  perSecond: (amount: string) => `+${amount} per second`,
  each: (amount: string) => `+${amount}/s`,
  pet: "Pet Mimi",
  purr: "Purr",
  zoomies: (seconds: number) => `Zoomies! ${seconds} s`,
  level: (level: string) => `Lv ${level}`,

  tabs: { team: "Team", mimi: "Mimi", finds: "Finds" },
  somethingNew: (tab: string) => `${tab}, something new`,

  helpers: {
    title: "They have learned",
    line: (percent: number) =>
      `While the game is open, your followers now buy levels and fulfil demands by themselves, whenever something costs at most ${percent}% of your treats.`,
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

  roles: {
    mouse: ({ others, each, together }: RoleNumbers) =>
      others === 0
        ? `×${each} per other kind of animal`
        : `×${together} from ${others} other ${others === 1 ? "kind" : "kinds"}`,
    pigeon: () => "Her demands cost half",
    raccoon: ({ away }: RoleNumbers) => `×${away} while you are away`,
    human: ({ pats }: RoleNumbers) => (pats === 1 ? "Pats her once a second" : `Pats her ${pats} times a second`),
    dog: ({ neighbours }: RoleNumbers) => `×${neighbours} for Human and Moon rabbit`,
    rabbit: ({ longer }: RoleNumbers) => `Zoomies last ${longer} s longer`,
  } satisfies Record<FollowerId, (numbers: RoleNumbers) => string>,
  pairs: {
    crumbs: { name: "Crumbs", line: "Every other kind now helps the pigeon too, not just the mouse." },
    backDoor: {
      name: "The Back Door",
      line: "The human leaves it open. The night shift now also comes during Zoomies.",
    },
    chase: { name: "The Chase", line: "Dog and moon rabbit bring double during Zoomies. Nobody gets caught." },
  } satisfies Record<PairId, Named>,
  almostPaired: (level: number, partner: string) => `Level ${level}: a pair with ${partner}`,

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

  album: {
    ranksTeach: (ranks: number) => `Ranks teach her Tricks. ${ranks} to spend.`,
    ranksWillTeach: "Ranks will teach her Tricks, from her next life on.",
    ranksAreDone: "Ranks taught her every Trick. The rest is for show.",
    found: (found: number, all: number) => `Album: ${found} of ${all} forms`,
    unknown: "???",
    hint: (path: string, stage: number) => `Choose ${path}, evolve ${["once", "twice", "three times"][stage - 1]}.`,
    rank: (rank: number, ranks: number) => `Rank ${rank} of ${ranks}`,
    livesLeft: (lives: number) =>
      lives === 1 ? "Next rank: 1 more life in this form" : `Next rank: ${lives} more lives in this form`,
    cosmic: "Cosmic. She expected nothing less.",
  },

  parcels: {
    closed: (count: number) => (count === 1 ? "A parcel" : `${count} parcels`),
    tear: "Tear it open",
    isNew: "New",
    complete: "Complete",
    rank: (rank: number) => `Rank ${rank}`,
    copies: (copies: number, needed: number) => `${copies} of ${needed}`,
    rarities: { common: "Common", rare: "Rare", epic: "Epic", legendary: "Legendary" } satisfies Record<Rarity, string>,
    untilEpic: (parcels: number) =>
      parcels === 1 ? "An epic find or better in the next parcel" : `An epic find or better within ${parcels} parcels`,
    untilLegendary: (parcels: number) =>
      parcels === 1 ? "A legendary find in the next parcel" : `A legendary find within ${parcels} parcels`,
    goOn: "Tap to carry on",
    gain: (percent: string) => `Income +${percent}%`,
    onlyABox: "Only a box this time. Her favourite.",
    arrived: { name: "A Parcel", line: "For her, apparently. Tap it to open it." },
    waiting: (parcels: number) => (parcels === 1 ? "1 parcel is waiting" : `${parcels} parcels are waiting`),
    open: "Open",
    openMany: (parcels: number) => `Open ${parcels} at once`,
    next: (time: string) => `The next parcel comes in ${time}.`,
    enough: "She has enough boxes for now.",
    howTheyWork: "What is in a parcel?",
  },

  odds: {
    line: (hours: number, most: number) =>
      `Three finds. A parcel comes every ${hours} hours, open app or not, until ${most} are waiting. Some places and forms bring an extra one. Parcels are not for sale.`,
    chance: (percent: string) => `${percent}%`,
    usual: "First and second find",
    last: "Third find",
    epicPromise: (parcels: number) => `An epic find or better comes after ${parcels} parcels at most.`,
    legendaryPromise: (parcels: number) => `A legendary find comes after ${parcels} parcels at most.`,
    first: "The first parcel always holds the same three finds, one of them epic.",
    complete: "She has everything there is. Parcels still come. She keeps the boxes.",
    fair: "New epic and legendary finds come before repeats. What is complete does not come again.",
    close: "Good to know",
  },

  collection: {
    sides: "What to look at",
    forms: "Forms",
    finds: "Finds",
    home: "Home",
    besideHer: "It stands beside her now.",
    whoMakesRoom: "Who makes room?",
    nobody: "Nobody",
    found: (found: number, all: number) => `Finds: ${found} of ${all}`,
    bonus: (percent: string) => `All finds together: income +${percent}%`,
    unknown: "???",
    notFound: (rarity: string) => `Not found yet, ${rarity}`,
    toNextRank: (copies: number, needed: number, rank: number) => `${copies} of ${needed} for rank ${rank}`,
    partsLeft: (parts: number) => (parts === 1 ? "There is one more part." : `There are ${parts} more parts.`),
    putBesideHer: "Put it beside her",
    putAway: "Put it away",
    close: "Close",
  },

  home: {
    open: (open: number, all: number) => `Rooms: ${open} of ${all}`,
    next: (parcels: number) => (parcels === 1 ? "The next parcel opens a room" : `${parcels} parcels to the next room`),
    inPlaces: (places: number) => `She is in ${WORDS[places] ?? places} places. Nobody brings it up.`,
    all: "Every room is open. She uses the boxes anyway.",
    closed: "Not open yet",
    parcelsLeft: (parcels: number) =>
      parcels === 1 ? "Opens with the next parcel." : `Opens after ${parcels} more parcels.`,
    whenHired: "That counts as soon as the animal works for her.",
    close: "Close",
    names: {
      pigeon: "The Loft",
      mouse: "The Cellar",
      raccoon: "The Kitchen",
      human: "The Good Room",
      dog: "The Hallway",
      rabbit: "The Moon Room",
    } satisfies Record<FollowerId, string>,
    movesIn: {
      pigeon: "The pigeon has moved in.",
      mouse: "The mouse has moved in.",
      raccoon: "The raccoon has moved in. By night.",
      human: "The human may sit here now.",
      dog: "The dog has moved in. He would rather not talk about it.",
      rabbit: "The moon rabbit has moved in.",
    } satisfies Record<FollowerId, string>,
    helps: {
      pigeon: ({ now }: RoomNumbers) => `Every demand you fulfil now pays ${now} minutes of income.`,
      mouse: ({ before, now }: RoomNumbers) =>
        `Every other kind of animal helps the mouse ×${now} instead of ×${before}.`,
      raccoon: ({ before, now }: RoomNumbers) => `The night shift brings ×${now} instead of ×${before}.`,
      human: ({ before, now }: RoomNumbers) => `${now} pats a second instead of ${before}.`,
      dog: ({ before, now }: RoomNumbers) => `Human and Moon rabbit bring ×${now} instead of ×${before}.`,
      rabbit: ({ before, now }: RoomNumbers) => `Zoomies count ×${now} instead of ×${before}.`,
    } satisfies Record<FollowerId, (numbers: RoomNumbers) => string>,
  },

  reset: {
    before: "Now",
    after: "Then",
    power: (amount: string) => `${amount} Purr Power`,
    stars: (amount: string) => (amount === "1" ? "1 Star" : `${amount} Stars`),
    income: (factor: string) => `Income ×${factor}`,
    thanks: (sources: string) => `Thanks to ${sources}.`,
    settling: (time: string) => `She has only just sat down. Allowed in ${time}`,
    sure: "Everything goes over the edge. What stands beside her is carried back.",
    yes: "Yes, push",
    notYet: "Not yet",
    stays: "Stays",
    goes: "Goes",
    album: (forms: number) => (forms === 1 ? "Album, 1 form" : `Album, ${forms} forms`),
    places: (places: number) => (places === 1 ? "1 place" : `${places} places`),
    rooms: (rooms: number) => (rooms === 1 ? "1 room of her home" : `${rooms} rooms of her home`),
    levels: (levels: string) => (levels === "1" ? "1 follower level" : `${levels} follower levels`),
    allPower: "All Purr Power",
    mostPower: "Most Purr Power, for now",
    demands: (demands: string) => (demands === "1" ? "1 demand" : `${demands} demands`),
    waitingStars: (stars: number) => (stars === 1 ? "The waiting Star" : `${stars} waiting Stars`),
    waitingEvolution: "The waiting evolution",
    finds: (finds: number) => (finds === 1 ? "1 find" : `${finds} finds`),
    nothingLost: "Nothing was lost. She checked.",
  },

  nextLife: {
    title: "Next Life",
    line: "Everything off the table, then again, stronger.",
    go: "Off the table",
    helpers: "From then on, your followers also buy by themselves.",
    needs: (earned: string, goal: string) => `${earned} of ${goal} treats earned`,
    begun: { name: "Next Life", line: "It was in the way." },
  },

  newUniverse: {
    title: "New Universe",
    line: "The universe goes too. The start is slower than today, but a Star raises your income for good, and Purr Power grows back.",
    bulk: "From the first Star on, followers buy as many levels at once as they like.",
    go: "Off with the universe",
    needs: (earned: string, goal: string) => `Next Star: ${earned} of ${goal} treats in this life`,
    begun: { name: "New Universe", line: "The old one had a draught." },
  },

  demand: {
    title: "She demands:",
    again: (demand: string) => `Again: ${demand}`,
    effect: (multiplier: number) => `×${multiplier} on everything`,
    fulfil: "Give in",
    list: demands,
  },

  away: {
    title: "While you were away",
    line: (time: string) => `You were gone for ${time}. She did not notice.`,
    brought: (amount: string) => `Your followers brought ${treats(amount)}.`,
    byRaccoons: (amount: string) => `${amount} of that is from the raccoons' night shift. No receipts.`,
    alreadySpent: "Your followers have already spent some of it. On themselves.",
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

export interface RoomNumbers {
  before: string;
  now: string;
}

export interface RoleNumbers {
  others: number;
  each: string;
  together: string;
  away: number;
  neighbours: number;
  pats: number;
  longer: number;
}

export type Messages = typeof en;
