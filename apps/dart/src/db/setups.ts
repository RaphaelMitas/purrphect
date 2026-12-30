import { randomUUID } from "expo-crypto";
import type { SQLiteDatabase } from "expo-sqlite";
import type { Rules } from "@/game/rules";
import { jsonFields } from "./jsonFields";
import { parseIds, parseRules } from "./parse";

export interface SetupContent {
  name: string | null;
  favorite: number;
  rules: string;
  player_ids: string;
  last_used_at: number;
  named_at: number;
  starred_at: number;
}

export interface StoredSetup extends SetupContent {
  id: string;
}

export const SETUP_COLUMNS = "name, favorite, rules, player_ids, last_used_at, named_at, starred_at";
const STORED_COLUMNS = `id, signature, ${SETUP_COLUMNS}`;

export const setupPlayers = (rules: Rules, players: string[]) => (rules.randomOrder ? [...players].sort() : players);

export const signature = (r: Rules, playerIds: string[]) =>
  JSON.stringify([
    r.start,
    r.out,
    r.firstTo,
    r.finish,
    playerIds,
    ...(r.randomOrder ? ["random"] : []),
    ...(r.in === "straight" ? [] : [`${r.in} in`]),
    ...(r.maxRounds === null ? [] : [`${r.maxRounds} rounds`]),
  ]);

export async function addSetups(db: SQLiteDatabase, setups: (SetupContent | StoredSetup)[]) {
  const stored = setups.map((setup) => ({
    id: randomUUID(),
    ...setup,
    signature: signature(parseRules(setup.rules), parseIds(setup.player_ids)),
  }));
  await db.runAsync(
    `INSERT INTO setups (${STORED_COLUMNS})
     SELECT ${jsonFields(STORED_COLUMNS)} FROM json_each(?) WHERE true
     ON CONFLICT(signature) DO UPDATE SET
       name = CASE WHEN (excluded.named_at, coalesce(excluded.name, '')) > (named_at, coalesce(name, ''))
                   THEN excluded.name ELSE name END,
       named_at = max(named_at, excluded.named_at),
       favorite = CASE WHEN (excluded.starred_at, excluded.favorite) > (starred_at, favorite)
                       THEN excluded.favorite ELSE favorite END,
       starred_at = max(starred_at, excluded.starred_at),
       last_used_at = max(last_used_at, excluded.last_used_at)`,
    JSON.stringify(stored),
  );
}

export async function dropSetupsOfGonePlayers(db: SQLiteDatabase) {
  await db.runAsync(
    `DELETE FROM setups WHERE EXISTS (
       SELECT 1 FROM json_each(player_ids) JOIN players ON players.id = value
       WHERE deleted_at IS NOT NULL OR joined = 1)`,
  );
}
