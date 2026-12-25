import { storedSwitch, useStored } from "@purrphect/ui/lib/stored-state";

const switches = { knock: storedSwitch("sound.knock"), caller: storedSwitch("sound.caller") };

export type SoundKind = keyof typeof switches;

export const useSoundEnabled = (kind: SoundKind) => useStored(switches[kind]);

export const setSoundEnabled = (kind: SoundKind, enabled: boolean) => switches[kind].update(() => enabled);
