import { CryptoDigestAlgorithm, digestStringAsync } from "expo-crypto";
import type { SQLiteDatabase } from "expo-sqlite";
import { COPY_FORMAT, type Copy, exportCopy, importCopy, parseCopy } from "@/db/copy";
import { isRecord } from "@/db/parse";
import type { CloudProblem, CloudState } from "./cloudState";
import type { CloudCopies, ListedCopy } from "./copies";

const digestOf = (text: string) => digestStringAsync(CryptoDigestAlgorithm.SHA256, text);

function problemOf(error: unknown): CloudProblem {
  const code = isRecord(error) ? error.code : undefined;
  if (code === "CLOUD_FULL") return "full";
  if (code === "CLOUD_GONE") return "removed";
  if (code === "CLOUD_SIGNED_OUT") return "signedOut";
  return "unreachable";
}

async function readCopy(cloud: CloudCopies, { id, format }: ListedCopy): Promise<{ text: string; copy: Copy } | null> {
  if (format > COPY_FORMAT) return null;
  const text = await cloud.read(id);
  try {
    return { text, copy: parseCopy(text) };
  } catch (error) {
    console.error(error);
    return null;
  }
}

export async function syncDevice(
  db: SQLiteDatabase,
  cloud: CloudCopies,
  before: CloudState,
  isStillOn: () => boolean,
): Promise<CloudState> {
  const state = { ...before };
  try {
    const account = await cloud.account();
    if (account === null) return { ...state, problem: "signedOut" };
    if (state.account !== null && state.account !== account) return { ...state, problem: "otherAccount" };

    const listed = await cloud.list();
    const own = listed.find((copy) => copy.id === state.device);
    if (state.savedDigest !== null && !own) return { ...state, problem: "removed" };

    let needsUpdate = false;
    for (const entry of listed) {
      if (state.seenTags[entry.id] === entry.tag) continue;
      const content = await readCopy(cloud, entry);
      if (!content) {
        needsUpdate = true;
        continue;
      }
      await importCopy(db, content.copy);
      state.seenTags = { ...state.seenTags, [entry.id]: entry.tag };
      if (entry === own) state.savedDigest = await digestOf(content.text);
    }

    const text = await exportCopy(db);
    const digest = await digestOf(text);
    let ownBytes = own?.bytes ?? 0;
    const isOwnFromNewerApp = own !== undefined && own.format > COPY_FORMAT;
    if (digest !== state.savedDigest && !isOwnFromNewerApp) {
      if (!isStillOn()) return state;
      if (state.savedDigest === null) await cloud.createZone();
      const saved = await cloud.write(state.device, COPY_FORMAT, text);
      state.seenTags = { ...state.seenTags, [saved.id]: saved.tag };
      state.savedDigest = digest;
      ownBytes = saved.bytes;
    }
    return {
      ...state,
      account,
      checkedAt: Date.now(),
      bytes: listed.reduce((sum, copy) => (copy === own ? sum : sum + copy.bytes), ownBytes),
      problem: needsUpdate ? "updateFirst" : null,
    };
  } catch (error) {
    console.warn(error);
    return { ...state, problem: problemOf(error) };
  }
}
