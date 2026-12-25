import { type Big, ZERO } from "./big";
import { config, followerIds, formIds } from "./config";
import { type GameState, newGame } from "./state";

type Migration = (saved: unknown) => unknown;

export type Decoded = { status: "ok"; state: GameState } | { status: "newer"; version: number } | { status: "damaged" };

const migrations: Migration[] = [];

const MAX_EXPONENT = 1e9;
const MAX_COUNT = 1e12;
const LATEST_DATE = 8.64e15;

class DamagedSave extends Error {}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

function record(value: unknown) {
  if (!isRecord(value)) throw new DamagedSave("Expected an object");
  return value;
}

function numberUpTo(max: number, value: unknown) {
  if (typeof value !== "number" || !(value >= 0 && value <= max)) throw new DamagedSave(`Bad number ${value}`);
  return value;
}

function count(value: unknown) {
  if (!Number.isInteger(value)) throw new DamagedSave(`Bad count ${value}`);
  return numberUpTo(MAX_COUNT, value);
}

function amount(value: unknown): Big {
  const { m, e } = record(value);
  if (m === 0 && e === 0) return ZERO;
  const valid = typeof m === "number" && typeof e === "number" && Number.isInteger(e);
  if (!valid || !(m >= 1 && m < 10 && Math.abs(e) <= MAX_EXPONENT)) throw new DamagedSave("Bad amount");
  return { m, e };
}

function parseState(value: unknown): GameState {
  const saved = record(value);
  const savedFollowers = record(saved.followers);
  const savedLives = record(saved.livesAsForm);
  const form = formIds.find((id) => id === saved.form);
  if (!form) throw new DamagedSave("Unknown form");
  const state = newGame(numberUpTo(LATEST_DATE, saved.seenAt));
  for (const id of followerIds) state.followers[id] = count(savedFollowers[id]);
  for (const id of formIds) state.livesAsForm[id] = count(savedLives[id]);
  return {
    ...state,
    form,
    treats: amount(saved.treats),
    treatsThisLife: amount(saved.treatsThisLife),
    treatsThisUniverse: amount(saved.treatsThisUniverse),
    treatsEver: amount(saved.treatsEver),
    purrPower: amount(saved.purrPower),
    demands: count(saved.demands),
    stars: count(saved.stars),
    livesFinished: count(saved.livesFinished),
    secondsThisLife: numberUpTo(LATEST_DATE, saved.secondsThisLife),
    purr: numberUpTo(config.zoomies.purrNeeded, saved.purr),
    zoomiesSeconds: numberUpTo(config.zoomies.seconds, saved.zoomiesSeconds),
    petsAllowed: numberUpTo(config.petting.maxPerSecond, saved.petsAllowed),
    autoBuyInSeconds: numberUpTo(config.autoBuy.everySeconds, saved.autoBuyInSeconds),
  };
}

function checksum(text: string) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  return (hash >>> 0).toString(16);
}

export function encode(state: GameState): string {
  const body = JSON.stringify(parseState(state));
  return JSON.stringify({ version: migrations.length + 1, checksum: checksum(body), body });
}

export function decode(text: string, steps = migrations): Decoded {
  try {
    const { version, checksum: expected, body } = record(JSON.parse(text));
    if (typeof version !== "number" || !Number.isInteger(version) || version < 1) return { status: "damaged" };
    if (version > steps.length + 1) return { status: "newer", version };
    if (typeof body !== "string" || checksum(body) !== expected) return { status: "damaged" };
    const migrated = steps.slice(version - 1).reduce((saved, step) => step(saved), JSON.parse(body));
    return { status: "ok", state: parseState(migrated) };
  } catch {
    return { status: "damaged" };
  }
}
