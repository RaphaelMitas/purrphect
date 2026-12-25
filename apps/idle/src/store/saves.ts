import { type Decoded, decode, encode } from "@/game/save";
import type { GameState } from "@/game/state";

export interface Disk {
  read: (key: string) => string | null;
  write: (key: string, text: string) => void;
}

export type Loaded = { status: "ok"; state: GameState } | { status: "empty" | "damaged" | "newer" | "unreachable" };

interface Slot {
  order: number;
  at: number;
  save: string;
}

const HOUR = 3_600_000;
const ALTERNATING = ["save.a", "save.b"] as const;
const BACKUPS = [
  { key: "save.hourly", every: HOUR },
  { key: "save.daily", every: 24 * HOUR },
] as const;

function isSlot(value: unknown): value is Slot {
  if (typeof value !== "object" || value === null) return false;
  if (!("order" in value && "at" in value && "save" in value)) return false;
  return Number.isInteger(value.order) && Number.isFinite(value.at) && typeof value.save === "string";
}

function parseSlot(text: string | null): Slot | null {
  if (text === null) return null;
  try {
    const value: unknown = JSON.parse(text);
    return isSlot(value) ? value : null;
  } catch {
    return null;
  }
}

export function createSaves(disk: Disk) {
  const slotIn = (key: string) => parseSlot(disk.read(key));
  const order = (key: string) => slotIn(key)?.order ?? 0;
  let lastOrder = 0;

  const readSaves = (): Loaded => {
    const keys = [...[...ALTERNATING].sort((a, b) => order(b) - order(a)), ...BACKUPS.map(({ key }) => key)];
    const written = keys.filter((key) => disk.read(key) !== null);
    if (written.length === 0) return { status: "empty" };
    lastOrder = Math.max(...written.map(order));
    const decoded = written.map((key): Decoded => {
      const slot = slotIn(key);
      return slot ? decode(slot.save) : { status: "damaged" };
    });
    if (decoded.some(({ status }) => status === "newer")) return { status: "newer" };
    const newest = decoded.find((result) => result.status === "ok");
    if (newest) return newest;
    for (const key of written) disk.write(`${key}.damaged`, disk.read(key) ?? "");
    return { status: "damaged" };
  };

  const load = (): Loaded => {
    try {
      return readSaves();
    } catch (error) {
      console.error(error);
      return { status: "unreachable" };
    }
  };

  const save = (state: GameState, now: number) => {
    const slot: Slot = { order: lastOrder + 1, at: now, save: encode(state) };
    const text = JSON.stringify(slot);
    disk.write(slot.order % 2 === 0 ? "save.a" : "save.b", text);
    lastOrder = slot.order;
    for (const { key, every } of BACKUPS) {
      const age = now - (slotIn(key)?.at ?? Number.NEGATIVE_INFINITY);
      if (age >= every || age < 0) disk.write(key, text);
    }
  };

  return { load, save };
}
