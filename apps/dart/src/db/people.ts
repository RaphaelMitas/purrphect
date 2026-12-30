import type { SQLiteDatabase } from "expo-sqlite";
import { parseIds, parseRules } from "./parse";
import { addSetups, dropSetupsOfGonePlayers, SETUP_COLUMNS, type SetupContent, setupPlayers } from "./setups";

type Mains = ReadonlyMap<string, string>;

export interface PersonPair {
  older_id: string;
  newer_id: string;
}

export function mainPlayers(ids: readonly string[], samePeople: readonly PersonPair[]): Map<string, string> {
  const mains = new Map(ids.map((id) => [id, id]));
  for (const pair of samePeople) {
    const both = [mains.get(pair.older_id), mains.get(pair.newer_id)];
    const main = ids.find((id) => both.includes(id));
    if (main === undefined) continue;
    for (const [id, current] of mains) if (both.includes(current)) mains.set(id, main);
  }
  return mains;
}

export async function loadMains(db: SQLiteDatabase) {
  const players = await db.getAllAsync<{ id: string }>(
    "SELECT id FROM players ORDER BY deleted_at IS NOT NULL, created_at, id",
  );
  const samePeople = await db.getAllAsync<PersonPair>("SELECT older_id, newer_id FROM same_people WHERE same = 1");
  return mainPlayers(
    players.map((p) => p.id),
    samePeople,
  );
}

export function asMains(mains: Mains, playerIds: string[]): string[] {
  const ids = playerIds.map((id) => mains.get(id) ?? id);
  return new Set(ids).size === ids.length ? ids : playerIds;
}

export const selvesOf = (mains: Mains, id: string) =>
  [...mains].filter(([, main]) => main === mains.get(id)).map(([self]) => self);

export const PLAYED_BY_ANY =
  "EXISTS (SELECT 1 FROM json_each(player_ids) WHERE value IN (SELECT value FROM json_each(?)))";

export async function joinPeople(db: SQLiteDatabase) {
  const mains = await loadMains(db);
  const joined = JSON.stringify([...mains].filter(([id, main]) => id !== main).map(([id]) => id));
  const setups = await db.getAllAsync<SetupContent & { id: string }>(
    `SELECT id, ${SETUP_COLUMNS} FROM setups WHERE ${PLAYED_BY_ANY}`,
    joined,
  );
  await db.runAsync(`DELETE FROM setups WHERE ${PLAYED_BY_ANY}`, joined);
  await addSetups(
    db,
    setups.map((setup) => {
      const ids = asMains(mains, parseIds(setup.player_ids));
      return { ...setup, player_ids: JSON.stringify(setupPlayers(parseRules(setup.rules), ids)) };
    }),
  );
  await db.runAsync("UPDATE players SET joined = id IN (SELECT value FROM json_each(?))", joined);
  await dropSetupsOfGonePlayers(db);
}
