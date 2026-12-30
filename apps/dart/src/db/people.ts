import type { SQLiteDatabase } from "expo-sqlite";
import { parseIds, parseRules } from "./parse";
import { queuedTransaction, setupPlayers } from "./repo";
import { addSetups, SETUP_COLUMNS, type SetupContent } from "./setups";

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

async function loadMains(db: SQLiteDatabase) {
  const players = await db.getAllAsync<{ id: string }>(
    "SELECT id FROM players ORDER BY deleted_at IS NOT NULL, created_at, id",
  );
  const samePeople = await db.getAllAsync<PersonPair>("SELECT older_id, newer_id FROM same_people WHERE same = 1");
  return mainPlayers(
    players.map((p) => p.id),
    samePeople,
  );
}

const PLAYED_BY_ANY = "EXISTS (SELECT 1 FROM json_each(player_ids) WHERE value IN (SELECT value FROM json_each(?)))";

export async function joinPeople(db: SQLiteDatabase) {
  const mains = await loadMains(db);
  const joined = JSON.stringify([...mains].filter(([id, main]) => id !== main).map(([id]) => id));
  const asMains = (playerIds: string) => {
    const ids = parseIds(playerIds).map((id) => mains.get(id) ?? id);
    return new Set(ids).size === ids.length ? ids : null;
  };

  const matches = await db.getAllAsync<{ id: string; player_ids: string }>(
    `SELECT id, player_ids FROM matches WHERE ${PLAYED_BY_ANY}`,
    joined,
  );
  for (const match of matches) {
    const ids = asMains(match.player_ids);
    if (ids) await db.runAsync("UPDATE matches SET player_ids = ? WHERE id = ?", JSON.stringify(ids), match.id);
  }

  const setups = await db.getAllAsync<SetupContent>(
    `SELECT ${SETUP_COLUMNS} FROM setups WHERE ${PLAYED_BY_ANY}`,
    joined,
  );
  await addSetups(
    db,
    setups.flatMap((setup) => {
      const ids = asMains(setup.player_ids);
      return ids ? [{ ...setup, player_ids: JSON.stringify(setupPlayers(parseRules(setup.rules), ids)) }] : [];
    }),
  );

  await db.runAsync("UPDATE players SET joined = id IN (SELECT value FROM json_each(?))", joined);
  await dropSetupsOfGonePlayers(db);
}

async function dropSetupsOfGonePlayers(db: SQLiteDatabase) {
  await db.runAsync(
    `DELETE FROM setups WHERE EXISTS (
       SELECT 1 FROM json_each(player_ids) JOIN players ON players.id = value
       WHERE deleted_at IS NOT NULL OR joined = 1)`,
  );
}

export function deletePlayer(db: SQLiteDatabase, id: string) {
  return queuedTransaction(db, async () => {
    const mains = await loadMains(db);
    const selves = JSON.stringify([...mains].filter(([, main]) => main === mains.get(id)).map(([self]) => self));
    await db.runAsync(
      "UPDATE players SET deleted_at = coalesce(deleted_at, ?) WHERE id IN (SELECT value FROM json_each(?))",
      Date.now(),
      selves,
    );
    await db.runAsync(`DELETE FROM matches WHERE finished_at IS NULL AND ${PLAYED_BY_ANY}`, selves);
    await dropSetupsOfGonePlayers(db);
  });
}
