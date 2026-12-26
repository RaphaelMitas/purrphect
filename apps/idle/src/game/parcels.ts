import { big, gte } from "./big";
import { config, type FindId, findIds, type Rarity, rarities } from "./config";
import type { Forever, GameState } from "./state";

export type Find = { id: FindId; rarity: Rarity };

export type OpenedFind = Find & {
  rank: number;
  rankedUp: boolean;
  isNew: boolean;
  copies: number;
  copiesForNextRank: number | null;
};

export type Guarantees = { untilEpic: number | null; untilLegendary: number | null };

export type OpenedParcel = Guarantees & { number: number; finds: OpenedFind[] };

type Finds = Forever["finds"];

export const allFinds: Find[] = rarities.flatMap((rarity) => findIds[rarity].map((id) => ({ id, rarity })));

function progress(finds: Finds, { id, rarity }: Find) {
  const copies = finds[id] ?? 0;
  const copiesForRank = config.finds.copiesForRank[rarity];
  return {
    copies,
    rank: copiesForRank.filter((needed) => copies >= needed).length,
    copiesForNextRank: copiesForRank.find((needed) => needed > copies) ?? null,
  };
}

export const findProgress = ({ forever }: GameState, find: Find) => progress(forever.finds, find);

export const findsOwned = ({ forever }: GameState) => allFinds.filter(({ id }) => forever.finds[id]).length;

export function findsBonus({ forever }: GameState) {
  const { bonusForRank, bonusFactor } = config.finds;
  let bonus = 1;
  for (const find of allFinds) {
    const { rank } = progress(forever.finds, find);
    for (const added of bonusForRank.slice(0, rank)) bonus += added * bonusFactor[find.rarity];
  }
  return bonus;
}

export function isGreat(rarity: Rarity) {
  "worklet";
  return rarity === "epic" || rarity === "legendary";
}

export function putBesideHer(state: GameState, id: FindId): GameState {
  const { life, forever } = state;
  const others = forever.findsBesideHer.filter((other) => other !== id);
  return {
    life,
    forever: { ...forever, findsBesideHer: [...others, id].slice(-config.finds.placesBesideHer) },
  };
}

export const putAway = ({ life, forever }: GameState, id: FindId): GameState => ({
  life,
  forever: { ...forever, findsBesideHer: forever.findsBesideHer.filter((other) => other !== id) },
});

function discoveries({ forever }: GameState) {
  const { forms, places } = config.parcels.discoveries;
  return (
    forms.filter((form) => forever.livesAsForm[form] > 0).length +
    places.filter((place) => gte(forever.treatsEver, big(config.places[place]))).length
  );
}

export const waitingParcels = (state: GameState) =>
  state.forever.parcelsWaiting + discoveries(state) - state.forever.discoveriesGranted;

export const parcelsSeen = (state: GameState) => state.forever.parcelsOpened + waitingParcels(state);

export const secondsToNextParcel = ({ forever }: GameState) =>
  forever.parcelsWaiting < config.parcels.mostWaiting ? forever.parcelInSeconds : null;

export function parcelsAfter(forever: Forever, seconds: number) {
  const { everySeconds, mostWaiting } = config.parcels;
  let { parcelInSeconds, parcelsWaiting } = forever;
  let left = seconds;
  while (parcelsWaiting < mostWaiting && left >= parcelInSeconds) {
    left -= parcelInSeconds;
    parcelInSeconds = everySeconds;
    parcelsWaiting++;
  }
  if (parcelsWaiting < mostWaiting) parcelInSeconds -= left;
  return { parcelInSeconds, parcelsWaiting };
}

const unfinished = (finds: Finds, rarity: Rarity) =>
  allFinds.filter((find) => find.rarity === rarity && progress(finds, find).copiesForNextRank !== null);

export function guarantees({ forever }: GameState): Guarantees {
  const { epic, legendary } = config.parcels.guaranteedWithin;
  const { finds, sinceEpic, sinceLegendary } = forever;
  return {
    untilEpic: unfinished(finds, "epic").length > 0 ? Math.max(1, epic - sinceEpic) : null,
    untilLegendary: unfinished(finds, "legendary").length > 0 ? Math.max(1, legendary - sinceLegendary) : null,
  };
}

function chances(seed: number, parcel: number) {
  let luck = Math.imul(seed ^ Math.imul(parcel + 1, 0x9e3779b1), 0x85ebca6b) >>> 0;
  return () => {
    luck = (luck + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(luck ^ (luck >>> 15), luck | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

function pick(finds: Finds, wanted: Rarity, chance: number): Find | undefined {
  const wantedOrLower = rarities.slice(0, rarities.indexOf(wanted) + 1).reverse();
  const rarity = [...wantedOrLower, ...rarities].find((each) => unfinished(finds, each).length > 0);
  if (!rarity) return undefined;
  const pool = unfinished(finds, rarity);
  const missing = pool.filter(({ id }) => !finds[id]);
  const mayRepeat = rarity === "common" || rarity === "rare" || missing.length === 0;
  const choices = mayRepeat ? pool : missing;
  return choices[Math.floor(chance * choices.length)];
}

function lastRarity(state: GameState, chance: number): Rarity {
  const { epic, legendary } = config.parcels.lastFind;
  const { untilEpic, untilLegendary } = guarantees(state);
  if (chance < legendary || untilLegendary === 1) return "legendary";
  return chance < legendary + epic || untilEpic === 1 ? "epic" : "rare";
}

function unpack(state: GameState) {
  const { seed, parcelsOpened } = state.forever;
  let { finds } = state.forever;
  const opened: OpenedFind[] = [];
  const add = (find: Find | undefined) => {
    if (!find) return;
    const before = progress(finds, find);
    finds = { ...finds, [find.id]: before.copies + 1 };
    const after = progress(finds, find);
    opened.push({ ...find, ...after, isNew: before.copies === 0, rankedUp: after.rank > before.rank });
  };
  if (parcelsOpened === 0) {
    for (const find of allFinds) if (config.parcels.first.some((id) => id === find.id)) add(find);
    return { finds, opened };
  }
  const chance = chances(seed, parcelsOpened);
  const usualRarity = (): Rarity => (chance() < config.parcels.rareChance ? "rare" : "common");
  for (const wanted of [usualRarity(), usualRarity(), lastRarity(state, chance())]) add(pick(finds, wanted, chance()));
  return { finds, opened };
}

export function openParcel(state: GameState): { state: GameState; opened: OpenedParcel } | null {
  if (waitingParcels(state) < 1) return null;
  const { life, forever } = state;
  const { finds, opened } = unpack(state);
  const free = config.finds.placesBesideHer - forever.findsBesideHer.length;
  const toShow = opened.filter((find) => find.isNew && isGreat(find.rarity)).slice(0, free);
  const found = (rarity: Rarity) => opened.some((find) => find.rarity === rarity);
  const fromCountdown = forever.parcelsWaiting > 0 ? 1 : 0;
  const next: GameState = {
    life,
    forever: {
      ...forever,
      finds,
      findsBesideHer: [...forever.findsBesideHer, ...toShow.map(({ id }) => id)],
      parcelsOpened: forever.parcelsOpened + 1,
      parcelsWaiting: forever.parcelsWaiting - fromCountdown,
      discoveriesGranted: forever.discoveriesGranted + 1 - fromCountdown,
      sinceEpic: found("epic") || found("legendary") ? 0 : forever.sinceEpic + 1,
      sinceLegendary: found("legendary") ? 0 : forever.sinceLegendary + 1,
    },
  };
  return { state: next, opened: { number: next.forever.parcelsOpened, finds: opened, ...guarantees(next) } };
}
