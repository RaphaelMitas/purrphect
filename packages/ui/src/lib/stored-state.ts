import Storage from "expo-sqlite/kv-store";
import { useSyncExternalStore } from "react";
import { observable } from "./observable";

interface Stored<T> {
  read: () => T;
  subscribe: (listener: () => void) => () => void;
  update: (change: (state: T) => T) => void;
}

export function storedState<T>(key: string, parse: (raw: string | null) => T): Stored<T> {
  const restored = () => {
    try {
      return parse(Storage.getItemSync(key));
    } catch (error) {
      console.error(error);
      return parse(null);
    }
  };
  const { read, subscribe, write } = observable(restored());

  const update = (change: (state: T) => T) => {
    const next = change(read());
    write(next);
    try {
      Storage.setItemSync(key, JSON.stringify(next));
    } catch (error) {
      console.error(error);
    }
  };

  return { read, subscribe, update };
}

export const storedSwitch = (key: string) => storedState(key, (raw) => raw !== "false");

export const useStored = <T>({ subscribe, read }: Stored<T>) => useSyncExternalStore(subscribe, read);
