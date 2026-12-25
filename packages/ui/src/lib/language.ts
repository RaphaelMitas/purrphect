export const LANGUAGE_OPTIONS = [
  { value: "en", label: "English" },
  { value: "de", label: "Deutsch" },
  { value: "fr", label: "Français" },
] as const;

export type Language = (typeof LANGUAGE_OPTIONS)[number]["value"];
export type LanguagePreference = Language | "system";

interface DeviceLocale {
  languageCode: string | null;
  languageTag: string;
}

const isLanguage = (value: unknown): value is Language => LANGUAGE_OPTIONS.some((option) => option.value === value);

export const isLanguagePreference = (value: unknown): value is LanguagePreference =>
  value === "system" || isLanguage(value);

export const localeTag = (language: Language, deviceLocales: readonly DeviceLocale[]): string =>
  deviceLocales.find(({ languageCode }) => languageCode === language)?.languageTag ?? language;

export function resolveLanguage(
  preference: LanguagePreference,
  deviceLocales: readonly Pick<DeviceLocale, "languageCode">[],
): Language {
  if (preference !== "system") return preference;
  return deviceLocales.map(({ languageCode }) => languageCode).find(isLanguage) ?? "en";
}
