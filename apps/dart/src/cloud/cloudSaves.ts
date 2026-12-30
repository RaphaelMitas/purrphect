import { observable } from "@purrphect/ui/lib/observable";
import { storedState, useStored } from "@purrphect/ui/lib/stored-state";
import { randomUUID } from "expo-crypto";
import { useFocusEffect } from "expo-router";
import { type SQLiteDatabase, useSQLiteContext } from "expo-sqlite";
import { useCallback, useSyncExternalStore } from "react";
import { AppState } from "react-native";
import { forgetCloud, parseCloudState } from "./cloudState";
import { cloudCopies } from "./copies";
import { syncDevice } from "./syncDevice";

const stored = storedState("cloud", (raw) => parseCloudState(raw, randomUUID));
const checking = observable(false);

let work: Promise<unknown> = Promise.resolve();
let isQueued = false;

export const hasCloudSaves = cloudCopies !== null;
export const useCloudState = () => useStored(stored);
export const useCloudChecking = () => useSyncExternalStore(checking.subscribe, checking.read);

type Cloud = NonNullable<typeof cloudCopies>;

function inBackground(cloud: Cloud, job: () => Promise<void>): Promise<void> {
  const result = work.then(async () => {
    const task = await cloud.beginBackgroundWork();
    checking.write(true);
    try {
      await job();
    } finally {
      checking.write(false);
      await cloud.endBackgroundWork(task);
    }
  });
  work = result.catch(console.error);
  return result;
}

const isEnabled = () => stored.read().enabled;
const rememberThisDevice = () => stored.update((state) => state);

async function sync(db: SQLiteDatabase, cloud: Cloud) {
  if (!isEnabled()) return;
  rememberThisDevice();
  const after = await syncDevice(db, cloud, stored.read(), isEnabled);
  stored.update(({ enabled }) => ({ ...after, enabled }));
}

export function syncCloud(db: SQLiteDatabase) {
  const cloud = cloudCopies;
  if (!cloud || !isEnabled() || isQueued) return;
  isQueued = true;
  void inBackground(cloud, () => {
    isQueued = false;
    return sync(db, cloud);
  }).catch(() => {
    isQueued = false;
  });
}

export function setCloudEnabled(db: SQLiteDatabase, enabled: boolean) {
  stored.update((state) => ({ ...state, enabled }));
  syncCloud(db);
}

export function saveToCloudAgain(db: SQLiteDatabase) {
  const cloud = cloudCopies;
  if (!cloud) return;
  void inBackground(cloud, () => {
    stored.update(forgetCloud);
    return sync(db, cloud);
  }).catch(() => {});
}

export async function deleteCloudCopies() {
  const cloud = cloudCopies;
  if (!cloud) return;
  await inBackground(cloud, async () => {
    if ((await cloud.account()) !== stored.read().account) throw new Error("The copies are in another account");
    await cloud.deleteAll();
    stored.update((state) => ({ ...forgetCloud(state), enabled: false }));
  });
}

export function useCloudSync() {
  const db = useSQLiteContext();
  useFocusEffect(
    useCallback(() => {
      syncCloud(db);
      const subscription = AppState.addEventListener("change", (state) => {
        if (state === "active") syncCloud(db);
      });
      return () => subscription.remove();
    }, [db]),
  );
}
