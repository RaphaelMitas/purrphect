import { isRecord } from "@/db/parse";

const CLOUD_PROBLEMS = ["unreachable", "signedOut", "full", "updateFirst", "removed", "otherAccount"] as const;

export type CloudProblem = (typeof CLOUD_PROBLEMS)[number];

export interface CloudState {
  enabled: boolean;
  device: string;
  account: string | null;
  seenTags: Record<string, string>;
  savedDigest: string | null;
  checkedAt: number | null;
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
    seenTags: Object.fromEntries(tags.filter((tag): tag is [string, string] => typeof tag[1] === "string")),
    savedDigest: textOrNull(saved.savedDigest),
    checkedAt: numberOrNull(saved.checkedAt),
    bytes: numberOrNull(saved.bytes) ?? 0,
    problem: CLOUD_PROBLEMS.find((problem) => problem === saved.problem) ?? null,
  };
}

export const forgetCloud = ({ enabled, device }: CloudState): CloudState => ({
  enabled,
  device,
  account: null,
  seenTags: {},
  savedDigest: null,
  checkedAt: null,
  bytes: 0,
  problem: null,
});
