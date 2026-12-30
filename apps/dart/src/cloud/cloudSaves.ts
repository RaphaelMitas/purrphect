import { observable } from "@purrphect/ui/lib/observable";
import { storedState, useStored } from "@purrphect/ui/lib/stored-state";
import { randomUUID } from "expo-crypto";
import { useFocusEffect } from "expo-router";
import { type SQLiteDatabase, useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useSyncExternalStore } from "react";
import { AppState } from "react-native";
import { matchesOnScreen } from "@/db/copy";
import { serialQueue } from "@/lib/serialQueue";
import { parseCloudState, startOver } from "./cloudState";
import { type CloudCopiesModule, cloudCopies } from "./copies";
import { syncDevice } from "./syncDevice";

const stored = storedState("cloud", (raw) => parseCloudState(raw, randomUUID));
const checking = observable(false);
const jobs = serialQueue();
let isSyncQueued = false;

export const hasCloudSaves = cloudCopies !== null;
export const useCloudState = () => useStored(stored);
export const useCloudChecking = () => useSyncExternalStore(checking.subscribe, checking.read);

function inBackground(cloud: CloudCopiesModule, job: () => Promise<void>): Promise<void> {
  return jobs.run(async () => {
    const task = await cloud.beginBackgroundWork();
    checking.write(true);
    try {
      await job();
    } finally {
      checking.write(false);
      await cloud.endBackgroundWork(task);
    }
  });
}

const rememberThisDevice = () => stored.update((state) => state);

export function syncCloud(db: SQLiteDatabase) {
  const cloud = cloudCopies;
  if (!cloud || !stored.read().enabled || isSyncQueued) return;
  isSyncQueued = true;
  inBackground(cloud, async () => {
    isSyncQueued = false;
    if (!stored.read().enabled) return;
    rememberThisDevice();
    await syncDevice(db, cloud, stored);
  }).catch((error: unknown) => {
    isSyncQueued = false;
    console.error(error);
  });
}

export function setCloudEnabled(db: SQLiteDatabase, enabled: boolean) {
  stored.update((state) => ({ ...state, enabled }));
  syncCloud(db);
}

export function saveToCloudAgain(db: SQLiteDatabase) {
  jobs.run(async () => stored.update(startOver)).catch(console.error);
  syncCloud(db);
}

export async function deleteCloudCopies() {
  const cloud = cloudCopies;
  if (!cloud) return;
  await inBackground(cloud, async () => {
    const { account } = stored.read();
    if (account !== null) await cloud.deleteAll(account);
    stored.update((state) => ({ ...startOver(state), enabled: false }));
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

export function useKeepMatchOffCloud(matchId: string) {
  const db = useSQLiteContext();
  useEffect(() => {
    matchesOnScreen.add(matchId);
    return () => {
      matchesOnScreen.delete(matchId);
      syncCloud(db);
    };
  }, [db, matchId]);
}
