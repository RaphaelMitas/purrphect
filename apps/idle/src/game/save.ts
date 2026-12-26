import { config, followerIds, pathIds } from "./config";
import {
  amount,
  cappedAt,
  count,
  countEach,
  countsById,
  digits,
  each,
  form,
  known,
  knownFinds,
  numberUpTo,
  record,
  text,
} from "./fields";
import { fromVersion1 } from "./fromVersion1";
import { withNewFields } from "./newFields";
import { type GameState, newGame } from "./state";
import { refundOverspent } from "./tricks";
import { zoomiesLength } from "./view";

type Migration = (saved: unknown, seed: number) => unknown;

export type Decoded = { status: "ok"; state: GameState } | { status: "newer" | "damaged" };

const migrations: Migration[] = [fromVersion1, withNewFields, withNewFields];

const LATEST_DATE = 8.64e15;

const time = (value: unknown) => numberUpTo(LATEST_DATE, value);

function parseState(value: unknown): GameState {
  const saved = record(value);
  const life = record(saved.life);
  const forever = record(saved.forever);
  const fresh = newGame(0, 0);
  const state: GameState = {
    life: {
      treats: amount(life.treats),
      treatsThisLife: amount(life.treatsThisLife),
      followers: countEach(fresh.life.followers, life.followers),
      demands: count(life.demands),
      form: form(life.form),
      secondsThisLife: time(life.secondsThisLife),
      secondsWatched: time(life.secondsWatched),
      evolvedAtSeconds: each(time, life.evolvedAtSeconds),
      strengthAtBirth: digits(life.strengthAtBirth),
      purr: cappedAt(config.zoomies.purrNeeded, life.purr),
      zoomiesSeconds: numberUpTo(Number.MAX_VALUE, life.zoomiesSeconds),
      autoBuyInSeconds: cappedAt(config.autoBuy.everySeconds, life.autoBuyInSeconds),
      tricks: each(text, life.tricks),
      oldPath: known(pathIds, life.oldPath),
      secondsWithoutPet: time(life.secondsWithoutPet),
    },
    forever: {
      treatsThisUniverse: amount(forever.treatsThisUniverse),
      treatsEver: amount(forever.treatsEver),
      livesAsForm: countEach(fresh.forever.livesAsForm, forever.livesAsForm),
      purrPower: amount(forever.purrPower),
      stars: count(forever.stars),
      livesFinished: count(forever.livesFinished),
      goalDigits: each(digits, forever.goalDigits),
      petsAllowed: cappedAt(config.petting.maxPerSecond, forever.petsAllowed),
      seenAt: time(forever.seenAt),
      seed: count(forever.seed),
      finds: countsById(forever.finds),
      findsBesideHer: knownFinds(forever.findsBesideHer),
      unseen: each(knownFinds, forever.unseen),
      parcelInSeconds: cappedAt(config.parcels.everySeconds, forever.parcelInSeconds),
      parcelsWaiting: cappedAt(config.parcels.mostWaiting, count(forever.parcelsWaiting)),
      parcelsOpened: count(forever.parcelsOpened),
      discoveriesGranted: count(forever.discoveriesGranted),
      sinceEpic: count(forever.sinceEpic),
      sinceLegendary: count(forever.sinceLegendary),
      learned: each(text, forever.learned),
      worn: each(text, forever.worn),
      favourite: known(followerIds, forever.favourite) ?? fresh.forever.favourite,
    },
  };
  const zoomiesSeconds = Math.min(zoomiesLength(state), state.life.zoomiesSeconds);
  return refundOverspent({ ...state, life: { ...state.life, zoomiesSeconds } });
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

export function decode(text: string, seedIfMissing: number, steps = migrations): Decoded {
  try {
    const { version, checksum: expected, body } = record(JSON.parse(text));
    if (typeof version !== "number" || !Number.isInteger(version) || version < 1) return { status: "damaged" };
    if (version > steps.length + 1) return { status: "newer" };
    if (typeof body !== "string" || checksum(body) !== expected) return { status: "damaged" };
    const migrated = steps.slice(version - 1).reduce((saved, step) => step(saved, seedIfMissing), JSON.parse(body));
    return { status: "ok", state: parseState(migrated) };
  } catch {
    return { status: "damaged" };
  }
}
