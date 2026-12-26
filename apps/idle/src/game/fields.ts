import { type Big, ZERO } from "./big";
import { findIds, formIds, rarities } from "./config";

const MAX_EXPONENT = 1e9;
const MAX_COUNT = 1e12;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

export function record(value: unknown) {
  if (!isRecord(value)) throw new Error("Expected an object");
  return value;
}

export function numberUpTo(max: number, value: unknown) {
  if (typeof value !== "number" || !(value >= 0 && value <= max)) throw new Error(`Bad number ${value}`);
  return value;
}

export const cappedAt = (max: number, value: unknown) => Math.min(max, numberUpTo(Number.MAX_VALUE, value));

export const digits = (value: unknown) => numberUpTo(MAX_EXPONENT, value);

export function count(value: unknown) {
  if (!Number.isInteger(value)) throw new Error(`Bad count ${value}`);
  return numberUpTo(MAX_COUNT, value);
}

export function countEach<Id extends string>(before: Record<Id, number>, value: unknown) {
  const saved = record(value);
  const counted = { ...before };
  for (const id in counted) counted[id] = count(saved[id]);
  return counted;
}

export const countsById = (value: unknown) =>
  Object.fromEntries(Object.entries(record(value)).map(([id, counted]) => [id, count(counted)]));

export function amount(value: unknown): Big {
  const { m, e } = record(value);
  if (m === 0 && e === 0) return ZERO;
  const valid = typeof m === "number" && typeof e === "number" && Number.isInteger(e);
  if (!valid || !(m >= 1 && m < 10 && Math.abs(e) <= MAX_EXPONENT)) throw new Error("Bad amount");
  return { m, e };
}

export const known = <Id extends string>(ids: readonly Id[], value: unknown) => ids.find((id) => id === value) ?? null;

export function form(value: unknown) {
  const found = known(formIds, value);
  if (!found) throw new Error("Unknown form");
  return found;
}

export function text(value: unknown) {
  if (typeof value !== "string") throw new Error("Expected a text");
  return value;
}

export function each<T>(read: (value: unknown) => T, value: unknown) {
  if (!Array.isArray(value)) throw new Error("Expected a list");
  return value.map(read);
}

export function knownFinds(value: unknown) {
  const known = rarities.flatMap((rarity) => [...findIds[rarity]]);
  return each((saved) => known.filter((id) => id === saved), value).flat();
}
