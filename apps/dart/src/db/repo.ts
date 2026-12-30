import { isLanguagePreference, type LanguagePreference } from "@purrphect/ui/lib/language";
import { randomUUID } from "expo-crypto";
import type { SQLiteDatabase } from "expo-sqlite";
import type { Rules } from "@/game/rules";
import type { Landing } from "@/game/segments";
import type { PlayedMatch } from "@/game/stats";
import { shuffled } from "@/lib/shuffle";
import { parseDarts, parseIds, parseRules } from "./parse";

export const PLAYER_COLORS = [
  "#FF6FA3",
  "#5FCFAE",
  "#F2B84B",
  "#A58CFF",
  "#5DB7F0",
  "#FF9466",
  "#C06C9A",
  "#8BBF5A",
  "#E86F6F",
  "#4FB3B3",
  "#B38B6D",
  "#7C8CFF",
] as const;

export const playerColor = (i: number): string => PLAYER_COLORS[i % PLAYER_COLORS.length] ?? PLAYER_COLORS[0];

export interface Player {
  id: string;
  name: string;
  color: string;
  guest: boolean;
  deleted: boolean;
}

export interface Setup {
  id: string;
  name: string | null;
  favorite: boolean;
  rules: Rules;
  playerIds: string[];
  lastUsedAt: number;
}

export interface Match {
  id: string;
  rules: Rules;
  playerIds: string[];
  startedAt: number;
  finishedAt: number | null;
  darts: Landing[];
}

type PlayerRow = { id: string; name: string; color: string; guest: number; deleted_at: number | null };
type SetupRow = {
  id: string;
  name: string | null;
  favorite: number;
  rules: string;
  player_ids: string;
  last_used_at: number;
};
export type MatchRow = {
  id: string;
  rules: string;
  player_ids: string;
  started_at: number;
  finished_at: number | null;
  darts: string | null;
};

const toPlayer = (r: PlayerRow): Player => ({
  id: r.id,
  name: r.name,
  color: r.color,
  guest: r.guest === 1,
  deleted: r.deleted_at !== null,
});
const toSetup = (r: SetupRow): Setup => ({
  id: r.id,
  name: r.name,
  favorite: r.favorite === 1,
  rules: parseRules(r.rules),
  playerIds: parseIds(r.player_ids),
  lastUsedAt: r.last_used_at,
});

export async function listPlayers(db: SQLiteDatabase): Promise<Player[]> {
  const rows = await db.getAllAsync<PlayerRow>(
    "SELECT id, name, color, guest, deleted_at FROM players ORDER BY created_at",
  );
  return rows.map(toPlayer);
}

export const isRegular = (p: Player) => !p.guest && !p.deleted;

export const colorUses = (players: readonly Player[], color: string) =>
  players.filter((p) => p.color === color && isRegular(p)).length;

export function leastUsedColor(players: readonly Player[]): string {
  return [...PLAYER_COLORS].sort((a, b) => colorUses(players, a) - colorUses(players, b))[0] ?? playerColor(0);
}

async function insertPlayer(db: SQLiteDatabase, name: string, guest: boolean, color?: string): Promise<Player> {
  const player: Player = {
    id: randomUUID(),
    name,
    color: color ?? leastUsedColor(await listPlayers(db)),
    guest,
    deleted: false,
  };
  await db.runAsync(
    "INSERT INTO players (id, name, color, guest, created_at) VALUES (?, ?, ?, ?, ?)",
    player.id,
    name,
    player.color,
    guest ? 1 : 0,
    Date.now(),
  );
  return player;
}

export function addPlayer(db: SQLiteDatabase, name: string, color: string): Promise<Player> {
  return insertPlayer(db, name.trim(), false, color);
}

export async function setPlayerColor(db: SQLiteDatabase, id: string, color: string) {
  await db.runAsync("UPDATE players SET color = ?, updated_at = ? WHERE id = ?", color, Date.now(), id);
}

export function deletePlayer(db: SQLiteDatabase, id: string) {
  const playedBy = "EXISTS (SELECT 1 FROM json_each(player_ids) WHERE value = ?)";
  return queuedTransaction(db, async () => {
    await db.runAsync("UPDATE players SET deleted_at = ? WHERE id = ?", Date.now(), id);
    await db.runAsync(`DELETE FROM setups WHERE ${playedBy}`, id);
    await db.runAsync(`DELETE FROM matches WHERE finished_at IS NULL AND ${playedBy}`, id);
  });
}

export async function addGuest(db: SQLiteDatabase, name: (n: number) => string): Promise<Player> {
  const row = await db.getFirstAsync<{ n: number }>("SELECT COUNT(*) AS n FROM players WHERE guest = 1");
  return insertPlayer(db, name((row?.n ?? 0) + 1), true);
}

export async function listSetups(db: SQLiteDatabase): Promise<Setup[]> {
  const rows = await db.getAllAsync<SetupRow>(
    `SELECT id, name, favorite, rules, player_ids, last_used_at FROM setups
     WHERE favorite = 1 OR id IN (SELECT id FROM setups ORDER BY last_used_at DESC LIMIT 30)
     ORDER BY last_used_at DESC`,
  );
  return rows.map(toSetup);
}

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

export async function recordSetupUse(db: SQLiteDatabase, rules: Rules, players: string[]): Promise<string> {
  const playerIds = setupPlayers(rules, players);
  const id = randomUUID();
  await db.runAsync(
    `INSERT INTO setups (id, rules, player_ids, signature, last_used_at) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(signature) DO UPDATE SET last_used_at = excluded.last_used_at`,
    id,
    JSON.stringify(rules),
    JSON.stringify(playerIds),
    signature(rules, playerIds),
    Date.now(),
  );
  const row = await db.getFirstAsync<{ id: string }>(
    "SELECT id FROM setups WHERE signature = ?",
    signature(rules, playerIds),
  );
  return row?.id ?? id;
}

export async function setFavorite(db: SQLiteDatabase, setupId: string, favorite: boolean) {
  await db.runAsync(
    "UPDATE setups SET favorite = ?, updated_at = ? WHERE id = ?",
    favorite ? 1 : 0,
    Date.now(),
    setupId,
  );
}

export async function renameSetup(db: SQLiteDatabase, setupId: string, name: string) {
  await db.runAsync(
    "UPDATE setups SET name = ?, updated_at = ? WHERE id = ?",
    name.trim() || null,
    Date.now(),
    setupId,
  );
}

export async function createMatch(db: SQLiteDatabase, rules: Rules, players: string[]): Promise<string> {
  const setupId = await recordSetupUse(db, rules, players);
  const playerIds = rules.randomOrder ? shuffled(players) : players;
  const id = randomUUID();
  await db.runAsync(
    "INSERT INTO matches (id, setup_id, rules, player_ids, started_at) VALUES (?, ?, ?, ?, ?)",
    id,
    setupId,
    JSON.stringify(rules),
    JSON.stringify(playerIds),
    Date.now(),
  );
  return id;
}

const toMatch = (r: MatchRow): Match => ({
  id: r.id,
  rules: parseRules(r.rules),
  playerIds: parseIds(r.player_ids),
  startedAt: r.started_at,
  finishedAt: r.finished_at,
  darts: parseDarts(r.darts),
});

export const MATCH_COLUMNS = `id, rules, player_ids, started_at, finished_at,
  (SELECT group_concat(segment || coalesce(':' || half, ''), ' ' ORDER BY seq)
   FROM darts WHERE match_id = matches.id) AS darts`;

export async function getMatch(db: SQLiteDatabase, id: string): Promise<Match | null> {
  const row = await db.getFirstAsync<MatchRow>(`SELECT ${MATCH_COLUMNS} FROM matches WHERE id = ?`, id);
  return row ? toMatch(row) : null;
}

export async function latestOpenMatch(db: SQLiteDatabase): Promise<Match | null> {
  const row = await db.getFirstAsync<MatchRow>(
    `SELECT ${MATCH_COLUMNS} FROM matches WHERE finished_at IS NULL ORDER BY started_at DESC LIMIT 1`,
  );
  return row ? toMatch(row) : null;
}

let pendingWork: Promise<unknown> = Promise.resolve();

export async function savesSettled() {
  await pendingWork;
}

export function queued<T>(work: () => Promise<T>): Promise<T> {
  const result = pendingWork.then(work);
  pendingWork = result.catch(console.error);
  return result;
}

export function queuedTransaction(db: SQLiteDatabase, work: () => Promise<void>): Promise<void> {
  return queued(() => db.withTransactionAsync(work));
}

export async function insertDarts(db: SQLiteDatabase, matches: readonly { id: string; darts: readonly Landing[] }[]) {
  await db.runAsync(
    `INSERT INTO darts (match_id, seq, segment, half)
     SELECT played.value ->> 'id', dart.key, dart.value ->> 'segment', dart.value ->> 'half'
     FROM json_each(?) AS played, json_each(played.value, '$.darts') AS dart`,
    JSON.stringify(matches),
  );
}

async function markFinished(db: SQLiteDatabase, matchId: string, finished: boolean) {
  await db.runAsync("UPDATE matches SET finished_at = ? WHERE id = ?", finished ? Date.now() : null, matchId);
}

export function saveDarts(db: SQLiteDatabase, matchId: string, darts: readonly Landing[], finished: boolean) {
  return queuedTransaction(db, async () => {
    await db.runAsync("DELETE FROM darts WHERE match_id = ?", matchId);
    await insertDarts(db, [{ id: matchId, darts }]);
    await markFinished(db, matchId, finished);
  }).catch(console.error);
}

export function setMatchFinished(db: SQLiteDatabase, matchId: string, finished: boolean) {
  return queued(() => markFinished(db, matchId, finished)).catch(console.error);
}

export async function deleteMatch(db: SQLiteDatabase, matchId: string) {
  await db.runAsync("DELETE FROM matches WHERE id = ?", matchId);
}

export async function loadPlayersAndMatches(db: SQLiteDatabase) {
  const [players, matches] = await Promise.all([listPlayers(db), finishedMatches(db)]);
  return { players, matches };
}

export function byId(players: readonly Player[]): Map<string, Player> {
  return new Map(players.map((p) => [p.id, p]));
}

async function finishedMatches(db: SQLiteDatabase): Promise<PlayedMatch[]> {
  const rows = await db.getAllAsync<MatchRow>(
    `SELECT ${MATCH_COLUMNS} FROM matches WHERE finished_at IS NOT NULL ORDER BY finished_at`,
  );
  return rows.map((r) => ({ ...toMatch(r), finishedAt: r.finished_at ?? r.started_at }));
}

async function getPref(db: SQLiteDatabase, key: string): Promise<string | undefined> {
  const row = await db.getFirstAsync<{ value: string }>("SELECT value FROM prefs WHERE key = ?", key);
  return row?.value;
}

async function setPref(db: SQLiteDatabase, key: string, value: string) {
  await db.runAsync(
    "INSERT INTO prefs (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    key,
    value,
  );
}

export type InputMode = "board" | "tiles";

export async function getInputMode(db: SQLiteDatabase): Promise<InputMode> {
  return (await getPref(db, "input")) === "tiles" ? "tiles" : "board";
}

export async function setInputMode(db: SQLiteDatabase, mode: InputMode) {
  await setPref(db, "input", mode);
}

export async function getLanguage(db: SQLiteDatabase): Promise<LanguagePreference> {
  const value = await getPref(db, "language");
  return isLanguagePreference(value) ? value : "system";
}

export async function setLanguage(db: SQLiteDatabase, language: LanguagePreference) {
  await setPref(db, "language", language);
}
