import Storage from "expo-sqlite/kv-store";
import type { Disk } from "./saves";

export const disk: Disk = {
  read: (key) => Storage.getItemSync(key),
  write: (key, text) => Storage.setItemSync(key, text),
};
