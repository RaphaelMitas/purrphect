import { observable } from "@purrphect/ui/lib/observable";
import type { SQLiteDatabase } from "expo-sqlite";
import { jsonFields } from "./jsonFields";
import { isRecord, parseDarts, parseIds, parseRules } from "./parse";
import { joinPeople } from "./people";
import { insertDarts, MATCH_COLUMNS, queuedTransaction } from "./repo";
import { addSetups, SETUP_COLUMNS } from "./setups";

export const COPY_FORMAT = 1;

const PLAYER_COLUMNS = "id, name, color, guest, created_at, deleted_at, colored_at";
const PEOPLE_COLUMNS = "older_id, newer_id, same, decided_at";
const PLAYED_COLUMNS = "id, rules, player_ids, started_at, finished_at";

export const imports = observable(0);
const announceImport = () => imports.write(imports.read() + 1);

export const matchesOnScreen = new Set<string>();

export async function exportCopy(db: SQLiteDatabase): Promise<string> {
  let copy = "";
  await queuedTransaction(db, async () => {
    await joinPeople(db);
    copy = JSON.stringify({
      players: await db.getAllAsync(`SELECT ${PLAYER_COLUMNS} FROM players ORDER BY id`),
      setups: await db.getAllAsync(`SELECT ${SETUP_COLUMNS} FROM setups ORDER BY signature`),
      matches: await db.getAllAsync(
        `SELECT ${MATCH_COLUMNS} FROM matches
         WHERE finished_at IS NOT NULL AND id NOT IN (SELECT value FROM json_each(?)) ORDER BY id`,
        JSON.stringify([...matchesOnScreen]),
      ),
      people: await db.getAllAsync(`SELECT ${PEOPLE_COLUMNS} FROM same_people ORDER BY older_id, newer_id`),
    });
  });
  return copy;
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

export function parseCopy(json: string) {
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
      colored_at: number(r.colored_at),
    })),
    setups: rows(copy.setups, (r) => ({
      name: optional(r.name, text),
      favorite: number(r.favorite),
      rules: checked(r.rules, parseRules),
      player_ids: checked(r.player_ids, parseIds),
      last_used_at: number(r.last_used_at),
      named_at: number(r.named_at),
      starred_at: number(r.starred_at),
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

export type Copy = ReturnType<typeof parseCopy>;
type CopiedPlayer = Copy["players"][number];
type CopiedMatch = Copy["matches"][number];
type CopiedPair = Copy["people"][number];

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

async function namesakes(db: SQLiteDatabase, copied: CopiedPlayer[]): Promise<CopiedPair[]> {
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

async function addPeople(db: SQLiteDatabase, pairs: CopiedPair[]) {
  await db.runAsync(
    `INSERT INTO same_people (${PEOPLE_COLUMNS})
     SELECT ${jsonFields(PEOPLE_COLUMNS)} FROM json_each(?) WHERE true
     ON CONFLICT(older_id, newer_id) DO UPDATE SET same = excluded.same, decided_at = excluded.decided_at
     WHERE coalesce(excluded.same, -1) > coalesce(same, -1)
        OR (excluded.same = same AND excluded.decided_at < decided_at)`,
    JSON.stringify(pairs),
  );
}

async function addPlayers(db: SQLiteDatabase, players: CopiedPlayer[]) {
  await db.runAsync(
    `INSERT INTO players (${PLAYER_COLUMNS})
     SELECT ${jsonFields(PLAYER_COLUMNS)} FROM json_each(?) WHERE true
     ON CONFLICT(id) DO UPDATE SET
       color = CASE WHEN (excluded.colored_at, excluded.color) > (colored_at, color) THEN excluded.color ELSE color END,
       colored_at = max(colored_at, excluded.colored_at),
       deleted_at = coalesce(min(deleted_at, excluded.deleted_at), deleted_at, excluded.deleted_at)`,
    JSON.stringify(players),
  );
}

async function addMatches(db: SQLiteDatabase, copied: CopiedMatch[]) {
  const matches = copied.filter((m) => !matchesOnScreen.has(m.id));
  await db.runAsync(
    `DELETE FROM matches WHERE EXISTS (
       SELECT 1 FROM json_each(?) WHERE value ->> 'id' = matches.id
         AND (matches.finished_at IS NULL OR value ->> 'finished_at' < matches.finished_at))`,
    JSON.stringify(matches.map(({ id, finished_at }) => ({ id, finished_at }))),
  );
  const known = await db.getAllAsync<{ id: string }>("SELECT id FROM matches");
  const knownIds = new Set(known.map((m) => m.id));
  const missing = matches.filter((m) => !knownIds.has(m.id));
  await db.runAsync(
    `INSERT INTO matches (${PLAYED_COLUMNS}) SELECT ${jsonFields(PLAYED_COLUMNS)} FROM json_each(?)`,
    JSON.stringify(missing.map(({ darts, ...match }) => match)),
  );
  await insertDarts(
    db,
    missing.map((m) => ({ id: m.id, darts: parseDarts(m.darts) })),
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
     JOIN players AS older ON older.id = older_id AND older.deleted_at IS NULL AND older.joined = 0
     JOIN players AS newer ON newer.id = newer_id AND newer.deleted_at IS NULL AND newer.joined = 0
     WHERE same IS NULL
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
