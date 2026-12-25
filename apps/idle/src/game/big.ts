export type Big = { readonly m: number; readonly e: number };

export const ZERO: Big = { m: 0, e: 0 };

const DOUBLE_DIGITS = 17;

const SMALLEST_NORMAL = 1e-300;

function normalized(m: number, e: number): Big {
  const size = Math.abs(m);
  if (size >= 1 && size < 10) return { m, e };
  if (size === 0) return ZERO;
  if (size >= 10 && size < 100) return { m: m / 10, e: e + 1 };
  if (size < SMALLEST_NORMAL) return normalized(m / SMALLEST_NORMAL, e - 300);
  const shift = Math.floor(Math.log10(size));
  const mantissa = m / 10 ** shift;
  if (Math.abs(mantissa) >= 10) return { m: mantissa / 10, e: e + shift + 1 };
  if (Math.abs(mantissa) < 1) return { m: mantissa * 10, e: e + shift - 1 };
  return { m: mantissa, e: e + shift };
}

export const big = (value: number): Big => normalized(value, 0);

export function fromLog10(digits: number): Big {
  if (digits === -Infinity) return ZERO;
  const e = Math.floor(digits);
  return normalized(10 ** (digits - e), e);
}

export const log10 = (a: Big) => (a.m === 0 ? -Infinity : Math.log10(a.m) + a.e);

export const mul = (a: Big, b: Big) => normalized(a.m * b.m, a.e + b.e);

export const div = (a: Big, b: Big) => normalized(a.m / b.m, a.e - b.e);

export function add(a: Big, b: Big): Big {
  if (a.m === 0) return b;
  if (b.m === 0) return a;
  if (a.e < b.e) return add(b, a);
  const gap = a.e - b.e;
  return gap > DOUBLE_DIGITS ? a : normalized(a.m + b.m / 10 ** gap, a.e);
}

export const sub = (a: Big, b: Big) => add(a, { m: -b.m, e: b.e });

export function gte(a: Big, b: Big): boolean {
  if (a.m <= 0 || b.m <= 0 || a.e === b.e) return a.m >= b.m;
  return a.e > b.e;
}

export const toNumber = (a: Big) => (a.e > 308 ? Math.sign(a.m) * Infinity : a.m * 10 ** a.e);

export const floor = (a: Big) => (a.e > 15 ? a : big(Math.floor(toNumber(a) + 1e-9)));

export const ceil = (a: Big) => sub(ZERO, floor(sub(ZERO, a)));

export const shareOf = (have: Big, goal: Big, exponent = 1) =>
  Math.floor(Math.min(1, toNumber(div(have, goal)) ** exponent) * 100) / 100;
