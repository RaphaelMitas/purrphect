import { getLocales, useLocales } from "expo-localization";
import { useSyncExternalStore } from "react";
import { observable } from "@/lib/observable";
import { disk } from "@/store/disk";
import { de } from "./de";
import { en, type Messages } from "./en";
import { fr } from "./fr";

const MESSAGES = { en, de, fr };
type Language = keyof typeof MESSAGES;
export type Preference = Language | "system";

const KEY = "settings.language";

const isLanguage = (code: string | null): code is Language => code !== null && code in MESSAGES;

function stored(): Preference {
  const saved = disk.read(KEY);
  return isLanguage(saved) ? saved : "system";
}

const preference = observable(stored());

export function speak(next: Preference) {
  disk.write(KEY, next);
  preference.write(next);
}

export const usePreference = () => useSyncExternalStore(preference.subscribe, preference.read);

function messagesFor(chosen: Preference, locales: { languageCode: string | null; languageTag: string }[]): Messages {
  const language = chosen === "system" ? (locales.map((l) => l.languageCode).find(isLanguage) ?? "en") : chosen;
  const tag = locales.find(({ languageCode }) => languageCode === language)?.languageTag;
  return tag ? { ...MESSAGES[language], locale: tag } : MESSAGES[language];
}

export const useT = () => messagesFor(usePreference(), useLocales());

export const currentMessages = () => messagesFor(preference.read(), getLocales());
