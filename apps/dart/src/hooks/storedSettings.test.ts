import { expect, it, vi } from "vitest";
import { slotTheme } from "@/lib/themes";

const storage = vi.hoisted(
  () =>
    new Map([
      ["sound.knock", "false"],
      ["sound.caller", "true"],
      ["themes", '{"slots":{"light":"midnight","dark":"midnight"},"custom":[]}'],
    ]),
);

vi.mock("expo-sqlite/kv-store", () => ({
  default: {
    getItemSync: (key: string) => storage.get(key) ?? null,
    setItemSync: (key: string, value: string) => storage.set(key, value),
  },
}));
vi.mock("react-native", () => ({ useColorScheme: () => "light" }));
vi.mock("react", () => ({ useSyncExternalStore: (_: unknown, read: () => unknown) => read() }));

const { setSoundEnabled, useSoundEnabled } = await import("./useSoundSettings");
const { useThemes } = await import("./useThemes");

it("keeps the settings saved by version 1.0", () => {
  expect(useSoundEnabled("knock")).toBe(false);
  expect(useSoundEnabled("caller")).toBe(true);
  expect(slotTheme(useThemes(), "light").id).toBe("midnight");
});

it("writes a sound switch the way version 1.0 reads it", () => {
  setSoundEnabled("knock", true);
  setSoundEnabled("caller", false);
  expect(storage.get("sound.knock")).toBe("true");
  expect(storage.get("sound.caller")).toBe("false");
});
