import { decode, encode } from "@/game/save";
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

const DAMAGED = { status: "damaged" } as const;
const HOUR = 3_600_000;
const BACKUPS = [
  { key: "save.hourly", every: HOUR },
  { key: "save.daily", every: 24 * HOUR },
] as const;
const KEYS = ["save.a", "save.b", ...BACKUPS.map(({ key }) => key)];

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

export function createSaves(disk: Disk, seedIfMissing: number) {
  let lastOrder = 0;

  const readSaves = (): Loaded => {
    const written = KEYS.flatMap((key) => {
      const text = disk.read(key);
      if (text === null) return [];
      const slot = parseSlot(text);
      return { key, text, order: slot?.order ?? 0, decoded: slot ? decode(slot.save, seedIfMissing) : DAMAGED };
    }).sort((a, b) => b.order - a.order);
    const [latest] = written;
    if (!latest) return { status: "empty" };
    lastOrder = latest.order;
    if (written.some(({ decoded }) => decoded.status === "newer")) return { status: "newer" };
    for (const { decoded } of written) if (decoded.status === "ok") return decoded;
    for (const { key, text } of written) disk.write(`${key}.damaged`, text);
    return DAMAGED;
  };

  const load = (): Loaded => {
    try {
      return readSaves();
    } catch (error) {
      console.error(error);
      return { status: "unreachable" };
    }
  };

  const saveBackup = (key: string, every: number, text: string, now: number) => {
    try {
      const backup = parseSlot(disk.read(key));
      const readable = backup !== null && decode(backup.save, seedIfMissing).status === "ok";
      const age = now - (readable ? backup.at : Number.NEGATIVE_INFINITY);
      if (age >= every || age < 0) disk.write(key, text);
    } catch (error) {
      console.error(error);
    }
  };

  const save = (state: GameState, now: number) => {
    const slot: Slot = { order: lastOrder + 1, at: now, save: encode(state) };
    const text = JSON.stringify(slot);
    disk.write(slot.order % 2 === 0 ? "save.a" : "save.b", text);
    lastOrder = slot.order;
    for (const { key, every } of BACKUPS) saveBackup(key, every, text, now);
  };

  return { load, save };
}
