import type { FinishMode, RingRule, Rules } from "@/game/rules";
import { HALVES, isSegment, type Landing } from "@/game/segments";

const RING_RULES: readonly RingRule[] = ["double", "master", "straight"];
const FINISH_MODES: readonly FinishMode[] = ["leg", "places"];

export const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
const isPositiveInt = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v > 0;

export function parseRules(json: string): Rules {
  const v: unknown = JSON.parse(json);
  if (!isRecord(v)) throw new Error("Invalid rules");
  const out = RING_RULES.find((o) => o === v.out);
  const inRule = v.in === undefined ? "straight" : RING_RULES.find((r) => r === v.in);
  const finish = FINISH_MODES.find((f) => f === v.finish);
  const maxRounds = v.maxRounds ?? null;
  const roundsOk = maxRounds === null || isPositiveInt(maxRounds);
  if (!isPositiveInt(v.start) || !isPositiveInt(v.firstTo) || !inRule || !out || !finish || !roundsOk) {
    throw new Error("Invalid rules");
  }
  return {
    start: v.start,
    firstTo: v.firstTo,
    in: inRule,
    out,
    finish,
    randomOrder: v.randomOrder === true,
    maxRounds,
  };
}

export function parseIds(json: string): string[] {
  const v: unknown = JSON.parse(json);
  if (!Array.isArray(v) || !v.every((x): x is string => typeof x === "string")) throw new Error("Invalid player ids");
  return v;
}

function parseDart(value: string): Landing {
  const [segment = "", half] = value.split(":");
  if (!isSegment(segment)) throw new Error(`Invalid segment ${segment}`);
  return { segment, half: HALVES.find((h) => h === half) ?? null };
}

export const parseDarts = (darts: string | null): Landing[] => darts?.split(" ").map(parseDart) ?? [];
