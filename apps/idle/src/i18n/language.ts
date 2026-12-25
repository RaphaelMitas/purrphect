import {
  isLanguagePreference,
  type Language,
  type LanguagePreference,
  localeTag,
  resolveLanguage,
} from "@purrphect/ui/lib/language";
import { storedState, useStored } from "@purrphect/ui/lib/stored-state";
import { getLocales, type Locale, useLocales } from "expo-localization";
import { de } from "./de";
import { en, type Messages } from "./en";
import { fr } from "./fr";

const MESSAGES = { en, de, fr } satisfies Record<Language, Messages>;

export const preference = storedState("settings.language", (raw): LanguagePreference => {
  const stored: unknown = JSON.parse(raw ?? "null");
  return isLanguagePreference(stored) ? stored : "system";
});

function messagesFor(chosen: LanguagePreference, locales: Locale[]): Messages {
  const language = resolveLanguage(chosen, locales);
  return { ...MESSAGES[language], locale: localeTag(language, locales) };
}

export const useT = () => messagesFor(useStored(preference), useLocales());

export const currentMessages = () => messagesFor(preference.read(), getLocales());
