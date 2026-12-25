import { storedState, useStored } from "@purrphect/ui/lib/stored-state";
import { useColorScheme } from "react-native";
import { parseThemeState, type Slot, type ThemeState } from "@/lib/themes";

const themes = storedState("themes", parseThemeState);

export const updateThemes = themes.update;

export function useThemes(): ThemeState {
  return useStored(themes);
}

export function useSystemSlot(): Slot {
  return useColorScheme() === "dark" ? "dark" : "light";
}
