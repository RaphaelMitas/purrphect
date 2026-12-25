import { storedSwitch } from "@purrphect/ui/lib/stored-state";

export const switches = { sound: storedSwitch("settings.sound"), haptics: storedSwitch("settings.haptics") };
