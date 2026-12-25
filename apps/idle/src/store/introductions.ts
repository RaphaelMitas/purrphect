import { storedState } from "@purrphect/ui/lib/stored-state";

const introduced = storedState("seen.introductions", (raw): string[] => {
  const names: unknown = JSON.parse(raw ?? "[]");
  return Array.isArray(names) ? names.map(String) : [];
});

export function nextStranger<T extends string>(present: T[]): T | undefined {
  const stranger = present.find((name) => !introduced.read().includes(name));
  if (stranger) introduced.update((known) => [...known, stranger]);
  return stranger;
}
