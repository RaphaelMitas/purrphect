import { isRecord } from "@/db/parse";

const CLOUD_PROBLEMS = ["unreachable", "signedOut", "full", "updateFirst", "removed", "otherAccount"] as const;
const toCloudProblem = (value: unknown) => CLOUD_PROBLEMS.find((problem) => problem === value);

export const problemOf = (error: unknown): CloudProblem =>
  (isRecord(error) ? toCloudProblem(error.code) : undefined) ?? "unreachable";

export type CloudProblem = (typeof CLOUD_PROBLEMS)[number];

export interface CloudState {
  enabled: boolean;
  device: string;
  account: string | null;
  newAccount: string | null;
  seenTags: Record<string, string>;
  savedDigest: string | null;
  savedAt: number | null;
  bytes: number;
  problem: CloudProblem | null;
}

const textOrNull = (value: unknown) => (typeof value === "string" ? value : null);
const numberOrNull = (value: unknown) => (typeof value === "number" ? value : null);

export function parseCloudState(raw: string | null, newDevice: () => string): CloudState {
  const parsed: unknown = raw === null ? null : JSON.parse(raw);
  const saved = isRecord(parsed) ? parsed : {};
  const tags = isRecord(saved.seenTags) ? Object.entries(saved.seenTags) : [];
  return {
    enabled: saved.enabled !== false,
    device: textOrNull(saved.device) ?? newDevice(),
    account: textOrNull(saved.account),
    newAccount: textOrNull(saved.newAccount),
    seenTags: Object.fromEntries(tags.filter((tag): tag is [string, string] => typeof tag[1] === "string")),
    savedDigest: textOrNull(saved.savedDigest),
    savedAt: numberOrNull(saved.savedAt),
    bytes: numberOrNull(saved.bytes) ?? 0,
    problem: toCloudProblem(saved.problem) ?? null,
  };
}

export const lostItsCopy = ({ problem }: CloudState) => problem === "removed" || problem === "otherAccount";

export const forgetCopies = (state: CloudState): CloudState => ({
  ...state,
  seenTags: {},
  savedDigest: null,
  savedAt: null,
  bytes: 0,
  problem: null,
});

export const saveAgain = (state: CloudState): CloudState => ({
  ...forgetCopies(state),
  account: state.problem === "otherAccount" ? state.newAccount : state.account,
});
