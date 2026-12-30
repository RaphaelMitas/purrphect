import { requireOptionalNativeModule } from "expo";

export interface ListedCopy {
  id: string;
  tag: string;
  format: number;
  bytes: number;
}

export interface CloudCopies {
  account: () => Promise<string | null>;
  list: () => Promise<ListedCopy[]>;
  read: (id: string) => Promise<string>;
  createZone: () => Promise<void>;
  write: (account: string, id: string, format: number, text: string) => Promise<ListedCopy>;
  deleteAll: (account: string) => Promise<void>;
}

export interface CloudCopiesModule extends CloudCopies {
  beginBackgroundWork: () => Promise<number>;
  endBackgroundWork: (id: number) => Promise<void>;
}

const isDemo = process.env.EXPO_PUBLIC_DEMO === "1";

export const cloudCopies = isDemo ? null : requireOptionalNativeModule<CloudCopiesModule>("CloudCopies");
