import { type Big, big, toNumber } from "./big";

const LETTERS = "abcdefghijklmnopqrstuvwxyz";
const SUFFIXES = ["", "K", "M", "B", "T", ...[...LETTERS].flatMap((a) => [...LETTERS].map((b) => a + b))];
const SHORTEST_EXPONENT_ONLY = 10_000;

const formatters = new Map<string, Intl.NumberFormat>();

function decimal(value: number, decimals: number, locale: string) {
  const key = `${locale} ${decimals}`;
  const formatter =
    formatters.get(key) ?? new Intl.NumberFormat(locale, { maximumFractionDigits: decimals, useGrouping: false });
  formatters.set(key, formatter);
  const step = 10 ** decimals;
  return formatter.format(Math.floor(value * step + 1e-6) / step);
}

export const formatFactor = (value: Big, locale: string) =>
  value.e < 2 ? decimal(toNumber(value), 1, locale) : formatBig(value, locale);

export const formatShare = (value: number, locale: string) => decimal(value, 2, locale);

export function formatBig(value: Big, locale: string): string {
  if (value.e < 3) return decimal(toNumber(value), 0, locale);
  const suffix = SUFFIXES[Math.floor(value.e / 3)];
  const leading = value.e % 3;
  if (suffix) return decimal(value.m * 10 ** leading, 2 - leading, locale) + suffix;
  if (value.e < SHORTEST_EXPONENT_ONLY) return `${decimal(value.m, 1, locale)}e${value.e}`;
  return `e${formatBig(big(value.e), locale)}`;
}

export const formatPercent = (share: number, locale: string) => decimal(share * 100, 1, locale);
