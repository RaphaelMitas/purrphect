import { observable } from "@purrphect/ui/lib/observable";
import type { SQLiteDatabase } from "expo-sqlite";
import { isRecord, parseDarts, parseIds, parseRules } from "./parse";
import { insertDarts, MATCH_COLUMNS, type MatchRow, queued, queuedTransaction, setupPlayers, signature } from "./repo";

export const COPY_FORMAT = 1;

interface CopiedPlayer {
  id: string;
  name: string;
  color: string;
  guest: number;
  created_at: number;
  deleted_at: number | null;
  updated_at: number;
}

interface CopiedSetup {
  name: string | null;
  favorite: number;
  rules: string;
  player_ids: string;
  last_used_at: number;
  updated_at: number;
}

interface CopiedMatch extends MatchRow {
  finished_at: number;
}

interface PersonPair {
  older_id: string;
  newer_id: string;
  same: number | null;
  decided_at: number;
}

export interface Copy {
  players: CopiedPlayer[];
  setups: CopiedSetup[];
  matches: CopiedMatch[];
  people: PersonPair[];
}

const PLAYER_COLUMNS = "id, name, color, guest, created_at, deleted_at, updated_at";
const SETUP_COLUMNS = "name, favorite, rules, player_ids, last_used_at, updated_at";

export const imports = observable(0);
const announceImport = () => imports.write(imports.read() + 1);

export function exportCopy(db: SQLiteDatabase): Promise<string> {
  return queued(async () => {
    const copy: Copy = {
      players: await db.getAllAsync<CopiedPlayer>(`SELECT ${PLAYER_COLUMNS} FROM players ORDER BY id`),
      setups: await db.getAllAsync<CopiedSetup>(`SELECT ${SETUP_COLUMNS} FROM setups ORDER BY signature`),
      matches: await db.getAllAsync<CopiedMatch>(
        `SELECT ${MATCH_COLUMNS} FROM matches WHERE finished_at IS NOT NULL ORDER BY id`,
      ),
      people: await db.getAllAsync<PersonPair>(
        "SELECT older_id, newer_id, same, decided_at FROM same_people ORDER BY older_id, newer_id",
      ),
    };
    return JSON.stringify(copy);
  });
}

function text(value: unknown): string {
  if (typeof value !== "string") throw new Error("Expected text in the copy");
  return value;
}

function number(value: unknown): number {
  if (typeof value !== "number") throw new Error("Expected a number in the copy");
  return value;
}

const optional = <T>(value: unknown, parse: (value: unknown) => T): T | null => (value === null ? null : parse(value));

function rows<T>(value: unknown, parse: (row: Record<string, unknown>) => T): T[] {
  if (!Array.isArray(value)) throw new Error("Expected a list in the copy");
  return value.map((row: unknown) => {
    if (!isRecord(row)) throw new Error("Expected a row in the copy");
    return parse(row);
  });
}

function checked(value: unknown, parse: (value: string) => unknown): string {
  const source = text(value);
  parse(source);
  return source;
}

export function parseCopy(json: string): Copy {
  const copy: unknown = JSON.parse(json);
  if (!isRecord(copy)) throw new Error("Expected a copy");
  return {
    players: rows(copy.players, (r) => ({
      id: text(r.id),
      name: text(r.name),
      color: text(r.color),
      guest: number(r.guest),
      created_at: number(r.created_at),
      deleted_at: optional(r.deleted_at, number),
      updated_at: number(r.updated_at),
    })),
    setups: rows(copy.setups, (r) => ({
      name: optional(r.name, text),
      favorite: number(r.favorite),
      rules: checked(r.rules, parseRules),
      player_ids: checked(r.player_ids, parseIds),
      last_used_at: number(r.last_used_at),
      updated_at: number(r.updated_at),
    })),
    matches: rows(copy.matches, (r) => ({
      id: text(r.id),
      rules: checked(r.rules, parseRules),
      player_ids: checked(r.player_ids, parseIds),
      started_at: number(r.started_at),
      finished_at: number(r.finished_at),
      darts: optional(r.darts, (darts) => checked(darts, parseDarts)),
    })),
    people: rows(copy.people, (r) => ({
      older_id: text(r.older_id),
      newer_id: text(r.newer_id),
      same: optional(r.same, number),
      decided_at: number(r.decided_at),
    })),
  };
}

export async function importCopy(db: SQLiteDatabase, copy: Copy) {
  await queuedTransaction(db, async () => {
    await addPeople(db, [...(await namesakes(db, copy.players)), ...copy.people]);
    await addPlayers(db, copy.players);
    await addMatches(db, copy.matches);
    await addSetups(db, copy.setups);
    await joinPeople(db);
  });
  announceImport();
}

const isRegularRow = (p: CopiedPlayer) => p.guest === 0 && p.deleted_at === null;
const nameKey = (p: CopiedPlayer) => p.name.trim().toLocaleLowerCase();
const isOlder = (a: CopiedPlayer, b: CopiedPlayer) =>
  a.created_at < b.created_at || (a.created_at === b.created_at && a.id < b.id);

async function namesakes(db: SQLiteDatabase, copied: CopiedPlayer[]): Promise<PersonPair[]> {
  const local = await db.getAllAsync<CopiedPlayer>(`SELECT ${PLAYER_COLUMNS} FROM players`);
  const localIds = new Set(local.map((p) => p.id));
  const copiedIds = new Set(copied.map((p) => p.id));
  const onlyHere = local.filter((p) => isRegularRow(p) && !copiedIds.has(p.id));
  const onlyThere = copied.filter((p) => isRegularRow(p) && !localIds.has(p.id));
  return onlyThere.flatMap((there) =>
    onlyHere
      .filter((here) => nameKey(here) === nameKey(there))
      .map((here) => {
        const [older, newer] = isOlder(here, there) ? [here, there] : [there, here];
        return { older_id: older.id, newer_id: newer.id, same: null, decided_at: 0 };
      }),
  );
}

async function addPeople(db: SQLiteDatabase, pairs: PersonPair[]) {
  await db.runAsync(
    `INSERT INTO same_people (older_id, newer_id, same, decided_at)
     SELECT value ->> 'older_id', value ->> 'newer_id', value ->> 'same', value ->> 'decided_at'
     FROM json_each(?) WHERE true
     ON CONFLICT(older_id, newer_id) DO UPDATE SET same = excluded.same, decided_at = excluded.decided_at
     WHERE coalesce(excluded.same, -1) > coalesce(same, -1)
        OR (excluded.same = same AND excluded.decided_at < decided_at)`,
    JSON.stringify(pairs),
  );
}

async function addPlayers(db: SQLiteDatabase, players: CopiedPlayer[]) {
  await db.runAsync(
    `INSERT INTO players (${PLAYER_COLUMNS})
     SELECT value ->> 'id', value ->> 'name', value ->> 'color', value ->> 'guest',
       value ->> 'created_at', value ->> 'deleted_at', value ->> 'updated_at'
     FROM json_each(?) WHERE true
     ON CONFLICT(id) DO UPDATE SET
       color = CASE WHEN (excluded.updated_at, excluded.color) > (updated_at, color) THEN excluded.color ELSE color END,
       updated_at = max(updated_at, excluded.updated_at),
       deleted_at = coalesce(min(deleted_at, excluded.deleted_at), deleted_at, excluded.deleted_at)`,
    JSON.stringify(players),
  );
}

async function addMatches(db: SQLiteDatabase, matches: CopiedMatch[]) {
  const ended = JSON.stringify(matches.map(({ id, finished_at }) => ({ id, finished_at })));
  await db.runAsync(
    `DELETE FROM matches WHERE EXISTS (
       SELECT 1 FROM json_each(?) WHERE value ->> 'id' = matches.id
         AND (matches.finished_at IS NULL OR value ->> 'finished_at' < matches.finished_at))`,
    ended,
  );
  const known = await db.getAllAsync<{ id: string }>("SELECT id FROM matches");
  const knownIds = new Set(known.map((m) => m.id));
  const missing = matches.filter((m) => !knownIds.has(m.id));
  if (missing.length === 0) return;
  await db.runAsync(
    `INSERT INTO matches (id, rules, player_ids, started_at, finished_at)
     SELECT value ->> 'id', value ->> 'rules', value ->> 'player_ids', value ->> 'started_at', value ->> 'finished_at'
     FROM json_each(?)`,
    JSON.stringify(missing.map(({ darts, ...match }) => match)),
  );
  await insertDarts(
    db,
    missing.map((m) => ({ id: m.id, darts: parseDarts(m.darts) })),
  );
}

async function addSetups(db: SQLiteDatabase, setups: CopiedSetup[]) {
  const signed = setups.map((s) => ({ ...s, signature: signature(parseRules(s.rules), parseIds(s.player_ids)) }));
  await db.runAsync(
    `INSERT INTO setups (id, signature, ${SETUP_COLUMNS})
     SELECT lower(hex(randomblob(16))), value ->> 'signature', value ->> 'name', value ->> 'favorite',
       value ->> 'rules', value ->> 'player_ids', value ->> 'last_used_at', value ->> 'updated_at'
     FROM json_each(?) WHERE true
     ON CONFLICT(signature) DO UPDATE SET
       name = CASE WHEN excluded.updated_at > updated_at THEN excluded.name
                   WHEN excluded.updated_at = updated_at THEN coalesce(max(name, excluded.name), name, excluded.name)
                   ELSE name END,
       favorite = CASE WHEN excluded.updated_at > updated_at THEN excluded.favorite
                       WHEN excluded.updated_at = updated_at THEN max(favorite, excluded.favorite)
                       ELSE favorite END,
       updated_at = max(updated_at, excluded.updated_at),
       last_used_at = max(last_used_at, excluded.last_used_at)`,
    JSON.stringify(signed),
  );
}

export function oldestSelves(oldestFirst: readonly string[], pairs: readonly PersonPair[]): Map<string, string> {
  const selves = new Map<string, string>();
  const reached = new Set<string>();
  for (const oldest of oldestFirst) {
    if (reached.has(oldest)) continue;
    reached.add(oldest);
    const open = [oldest];
    for (let id = open.pop(); id !== undefined; id = open.pop()) {
      for (const pair of pairs) {
        const other = pair.older_id === id ? pair.newer_id : pair.newer_id === id ? pair.older_id : undefined;
        if (other === undefined || reached.has(other)) continue;
        reached.add(other);
        selves.set(other, oldest);
        open.push(other);
      }
    }
  }
  return selves;
}

const HAS_JOINED_PLAYER =
  "EXISTS (SELECT 1 FROM json_each(player_ids) WHERE value IN (SELECT value FROM json_each(?)))";

async function joinPeople(db: SQLiteDatabase) {
  const players = await db.getAllAsync<{ id: string }>("SELECT id FROM players ORDER BY created_at, id");
  const pairs = await db.getAllAsync<PersonPair>("SELECT * FROM same_people WHERE same = 1");
  const selves = oldestSelves(
    players.map((p) => p.id),
    pairs,
  );
  const joined = JSON.stringify([...selves.keys()]);
  const asOldestSelves = (playerIds: string) => {
    const ids = parseIds(playerIds).map((id) => selves.get(id) ?? id);
    return new Set(ids).size === ids.length ? ids : null;
  };

  const matches = await db.getAllAsync<Pick<MatchRow, "id" | "player_ids">>(
    `SELECT id, player_ids FROM matches WHERE ${HAS_JOINED_PLAYER}`,
    joined,
  );
  for (const match of matches) {
    const ids = asOldestSelves(match.player_ids);
    if (ids) await db.runAsync("UPDATE matches SET player_ids = ? WHERE id = ?", JSON.stringify(ids), match.id);
  }

  const setups = await db.getAllAsync<CopiedSetup>(
    `SELECT ${SETUP_COLUMNS} FROM setups WHERE ${HAS_JOINED_PLAYER}`,
    joined,
  );
  await addSetups(
    db,
    setups.flatMap((setup) => {
      const ids = asOldestSelves(setup.player_ids);
      return ids ? [{ ...setup, player_ids: JSON.stringify(setupPlayers(parseRules(setup.rules), ids)) }] : [];
    }),
  );

  await db.runAsync(
    `UPDATE players SET deleted_at = min(coalesce(deleted_at, joined.at), joined.at)
     FROM (SELECT value AS id, (SELECT min(decided_at) FROM same_people
                                WHERE same = 1 AND value IN (older_id, newer_id)) AS at
           FROM json_each(?)) AS joined
     WHERE players.id = joined.id`,
    joined,
  );
  await db.runAsync(
    `DELETE FROM setups WHERE EXISTS (
       SELECT 1 FROM json_each(player_ids) JOIN players ON players.id = value WHERE deleted_at IS NOT NULL)`,
  );
}

export interface PersonQuestion {
  name: string;
  olderId: string;
  newerId: string;
}

export async function nextPersonQuestion(db: SQLiteDatabase): Promise<PersonQuestion | null> {
  return db.getFirstAsync<PersonQuestion>(
    `SELECT older.name, older.id AS olderId, newer.id AS newerId
     FROM same_people
     JOIN players AS older ON older.id = older_id
     JOIN players AS newer ON newer.id = newer_id
     WHERE same IS NULL AND older.deleted_at IS NULL AND newer.deleted_at IS NULL
     ORDER BY older.created_at, newer.created_at LIMIT 1`,
  );
}

export async function answerPersonQuestion(db: SQLiteDatabase, question: PersonQuestion, same: boolean) {
  await queuedTransaction(db, async () => {
    await addPeople(db, [
      { older_id: question.olderId, newer_id: question.newerId, same: same ? 1 : 0, decided_at: Date.now() },
    ]);
    await joinPeople(db);
  });
  announceImport();
}
