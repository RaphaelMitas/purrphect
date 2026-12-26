import { big, gte } from "./big";
import { config, type FindId, type FollowerId, findIds, followerIds, type Rarity, rarities } from "./config";
import { followerUnlocked } from "./hiring";
import type { Forever, GameState } from "./state";

export type Find = { id: FindId; rarity: Rarity };

export type OpenedFind = Find & {
  rank: number;
  rankedUp: boolean;
  isNew: boolean;
  copies: number;
  copiesForNextRank: number | null;
};

type Guarantees = { untilEpic: number | null; untilLegendary: number | null };

export type OpenedParcel = Guarantees & { number: number; finds: OpenedFind[]; incomeFactor: number };

type Finds = Forever["finds"];

export const allFinds: Find[] = rarities.flatMap((rarity) => findIds[rarity].map((id) => ({ id, rarity })));

export const findsOf = (id: FollowerId) => allFinds.filter((find) => find.id.startsWith(`${id}/`));

const comesLater = (id: FollowerId) => config.finds.onceHireable.some((later) => later === id);

export const setsInPlay = (state: GameState) =>
  followerIds.filter((id) => !comesLater(id) || followerUnlocked(state, id));

interface Pool {
  finds: Finds;
  inPlay: Find[];
}

const poolOf = (state: GameState): Pool => ({
  finds: state.forever.finds,
  inPlay: setsInPlay(state).flatMap(findsOf),
});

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

const knownBonuses = new WeakMap<Finds, number>();

function bonusOf(finds: Finds) {
  const known = knownBonuses.get(finds);
  if (known !== undefined) return known;
  const { bonusForRank, bonusFactor } = config.finds;
  let bonus = 1;
  for (const find of allFinds) {
    const { rank } = progress(finds, find);
    for (const added of bonusForRank.slice(0, rank)) bonus += added * bonusFactor[find.rarity];
  }
  knownBonuses.set(finds, bonus);
  return bonus;
}

export const findsBonus = ({ forever }: GameState) => bonusOf(forever.finds);

export function isGreat(rarity: Rarity): rarity is "epic" | "legendary" {
  "worklet";
  return rarity === "epic" || rarity === "legendary";
}

export const isFullBesideHer = ({ forever }: GameState) =>
  forever.findsBesideHer.length >= config.finds.placesBesideHer;

export function putBesideHer(state: GameState, id: FindId, insteadOf?: FindId): GameState {
  const { life, forever } = state;
  if (forever.findsBesideHer.includes(id) || (isFullBesideHer(state) && !insteadOf)) return state;
  const findsBesideHer = insteadOf
    ? forever.findsBesideHer.map((other) => (other === insteadOf ? id : other))
    : [...forever.findsBesideHer, id];
  return { life, forever: { ...forever, findsBesideHer } };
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

const unfinished = ({ finds, inPlay }: Pool, rarity: Rarity) =>
  inPlay.filter((find) => find.rarity === rarity && progress(finds, find).copiesForNextRank !== null);

export function guarantees(state: GameState): Guarantees {
  const { epic, legendary } = config.parcels.guaranteedWithin;
  const { sinceEpic, sinceLegendary } = state.forever;
  const pool = poolOf(state);
  return {
    untilEpic: unfinished(pool, "epic").length > 0 ? Math.max(1, epic - sinceEpic) : null,
    untilLegendary: unfinished(pool, "legendary").length > 0 ? Math.max(1, legendary - sinceLegendary) : null,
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

const available = (pool: Pool, wanted: Rarity) =>
  [...rarities.slice(0, rarities.indexOf(wanted) + 1).reverse(), ...rarities].find(
    (rarity) => unfinished(pool, rarity).length > 0,
  );

function pick(pool: Pool, wanted: Rarity, chance: number): Find | undefined {
  const rarity = available(pool, wanted);
  if (!rarity) return undefined;
  const open = unfinished(pool, rarity);
  const missing = open.filter(({ id }) => !pool.finds[id]);
  const choices = isGreat(rarity) && missing.length > 0 ? missing : open;
  return choices[Math.floor(chance * choices.length)];
}

type Chances = Record<Rarity, number>;

function lastChances(state: GameState): Chances {
  const { epic, legendary } = config.parcels.lastFind;
  const { untilEpic, untilLegendary } = guarantees(state);
  if (untilLegendary === 1) return { common: 0, rare: 0, epic: 0, legendary: 1 };
  if (untilEpic === 1) return { common: 0, rare: 0, epic: 1 - legendary, legendary };
  return { common: 0, rare: 1 - epic - legendary, epic, legendary };
}

const usualChances: Chances = {
  common: 1 - config.parcels.rareChance,
  rare: config.parcels.rareChance,
  epic: 0,
  legendary: 0,
};

const rarityAt = (chances: Chances, chance: number) => {
  let left = chance;
  const fromTheBest = [...rarities].reverse();
  return fromTheBest.find((rarity) => {
    left -= chances[rarity];
    return left < 0;
  });
};

function whatComes(pool: Pool, wanted: Chances): Chances | null {
  const comes: Chances = { common: 0, rare: 0, epic: 0, legendary: 0 };
  for (const rarity of rarities) {
    const instead = available(pool, rarity);
    if (!instead) return null;
    comes[instead] += wanted[rarity];
  }
  return comes;
}

export function nextChances(state: GameState) {
  const pool = poolOf(state);
  const usual = whatComes(pool, usualChances);
  const last = whatComes(pool, lastChances(state));
  return usual && last && { usual, last };
}

export const firstParcelWaits = ({ forever }: GameState) => forever.parcelsOpened === 0;

function picksFor(state: GameState): Find[] {
  const { seed, parcelsOpened } = state.forever;
  if (firstParcelWaits(state)) return allFinds.filter(({ id }) => config.parcels.first.some((first) => first === id));
  const pool = poolOf(state);
  const chance = chances(seed, parcelsOpened);
  const picks: Find[] = [];
  const wanted = [usualChances, usualChances, lastChances(state)].map((each) => rarityAt(each, chance()) ?? "common");
  for (const rarity of wanted) {
    const find = pick(pool, rarity, chance());
    if (!find) continue;
    pool.finds = withOneMore(pool.finds, find);
    picks.push(find);
  }
  return picks;
}

const withOneMore = (finds: Finds, { id }: Find): Finds => ({ ...finds, [id]: (finds[id] ?? 0) + 1 });

export function unseenParcels(state: GameState): OpenedParcel[] {
  const { parcelsOpened, unseen } = state.forever;
  let finds = { ...state.forever.finds };
  for (const id of unseen.flat()) finds[id] = (finds[id] ?? 0) - 1;
  return unseen.map((ids, index) => {
    const bonusBefore = bonusOf(finds);
    const opened = ids.flatMap((id) =>
      allFinds
        .filter((find) => find.id === id)
        .map((find) => {
          const before = progress(finds, find);
          finds = withOneMore(finds, find);
          const after = progress(finds, find);
          return { ...find, ...after, isNew: before.copies === 0, rankedUp: after.rank > before.rank };
        }),
    );
    return {
      number: parcelsOpened - unseen.length + index + 1,
      finds: opened,
      incomeFactor: bonusOf(finds) / bonusBefore,
      ...guarantees(state),
    };
  });
}

export function revealSeen(state: GameState): GameState {
  const { life, forever } = state;
  return forever.unseen.length === 0 ? state : { life, forever: { ...forever, unseen: [] } };
}

export const gainOf = (parcels: readonly OpenedParcel[]) =>
  parcels.reduce((factor, { incomeFactor }) => factor * incomeFactor, 1) - 1;

export function openParcel(state: GameState): { state: GameState; opened: OpenedParcel } | null {
  if (waitingParcels(state) < 1) return null;
  const { life, forever } = state;
  const picks = picksFor(state);
  const free = config.finds.placesBesideHer - forever.findsBesideHer.length;
  const toShow = picks.filter(({ id, rarity }) => isGreat(rarity) && !forever.finds[id]).slice(0, free);
  const found = (rarity: Rarity) => picks.some((find) => find.rarity === rarity);
  const fromCountdown = forever.parcelsWaiting > 0 ? 1 : 0;
  const next: GameState = {
    life,
    forever: {
      ...forever,
      finds: picks.reduce(withOneMore, forever.finds),
      findsBesideHer: [...forever.findsBesideHer, ...toShow.map(({ id }) => id)],
      unseen: [...forever.unseen, picks.map(({ id }) => id)],
      parcelsOpened: forever.parcelsOpened + 1,
      parcelsWaiting: forever.parcelsWaiting - fromCountdown,
      discoveriesGranted: forever.discoveriesGranted + 1 - fromCountdown,
      sinceEpic: found("epic") || found("legendary") ? 0 : forever.sinceEpic + 1,
      sinceLegendary: found("legendary") ? 0 : forever.sinceLegendary + 1,
    },
  };
  const opened = unseenParcels(next).at(-1);
  return opened ? { state: next, opened } : null;
}
