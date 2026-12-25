import { storedState } from "@purrphect/ui/lib/stored-state";

const introduced = storedState("seen.introductions", (raw): string[] => {
  const names: unknown = JSON.parse(raw ?? "[]");
  return Array.isArray(names) ? names.map(String) : [];
});

export function newestStranger<T extends string>(present: T[]): T | undefined {
  const strangers = present.filter((name) => !introduced.read().includes(name));
  if (strangers.length > 0) introduced.update((known) => [...known, ...strangers]);
  return strangers.at(-1);
}
