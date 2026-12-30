import { CryptoDigestAlgorithm, digestStringAsync } from "expo-crypto";
import type { SQLiteDatabase } from "expo-sqlite";
import { COPY_FORMAT, type Copy, exportCopy, importCopy, parseCopy } from "@/db/copy";
import { type CloudProblem, type CloudState, problemOf } from "./cloudState";
import type { CloudCopies, ListedCopy } from "./copies";

export interface CloudStore {
  read: () => CloudState;
  update: (change: (state: CloudState) => CloudState) => void;
}

const digestOf = (text: string) => digestStringAsync(CryptoDigestAlgorithm.SHA256, text);

const totalBytes = (copies: readonly ListedCopy[]) => copies.reduce((sum, copy) => sum + copy.bytes, 0);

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

async function exchangeCopies(db: SQLiteDatabase, cloud: CloudCopies, store: CloudStore): Promise<CloudProblem | null> {
  const patch = (changes: Partial<CloudState>) => store.update((state) => ({ ...state, ...changes }));
  const markSeen = ({ id, tag }: ListedCopy) => patch({ seenTags: { ...store.read().seenTags, [id]: tag } });

  const { device, account: knownAccount } = store.read();
  const account = await cloud.account();
  if (account === null) return "signedOut";
  if (knownAccount !== null && knownAccount !== account) {
    patch({ newAccount: account });
    return "otherAccount";
  }
  patch({ account });

  const listed = await cloud.list();
  const isListed = (id: string) => listed.some((entry) => entry.id === id);
  if (!Object.keys(store.read().seenTags).every(isListed)) {
    patch({ bytes: 0 });
    return "removed";
  }
  patch({ bytes: totalBytes(listed) });

  let problem: CloudProblem | null = null;
  for (const entry of listed) {
    if (store.read().seenTags[entry.id] === entry.tag) continue;
    const content = await readCopy(cloud, entry);
    if (!content) {
      problem = "updateFirst";
      continue;
    }
    if (!(await importCopy(db, content.copy))) return problem;
    if (entry.id === device) patch({ savedDigest: await digestOf(content.text) });
    markSeen(entry);
  }

  const own = listed.find((entry) => entry.id === device);
  if (own && own.format > COPY_FORMAT) return problem;

  const text = await exportCopy(db);
  const digest = await digestOf(text);
  if (digest !== store.read().savedDigest) {
    if (listed.length === 0) await cloud.createZone();
    if (!store.read().enabled) return problem;
    const saved = await cloud.write(account, device, COPY_FORMAT, text);
    patch({ savedDigest: digest, bytes: totalBytes([...listed.filter((entry) => entry !== own), saved]) });
    markSeen(saved);
  }
  patch({ savedAt: Date.now() });
  return problem;
}

export async function syncDevice(db: SQLiteDatabase, cloud: CloudCopies, store: CloudStore) {
  const finish = (problem: CloudProblem | null) => store.update((state) => ({ ...state, problem }));
  try {
    finish(await exchangeCopies(db, cloud, store));
  } catch (error) {
    console.warn(error);
    finish(problemOf(error));
  }
}
