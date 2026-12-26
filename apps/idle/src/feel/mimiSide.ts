import { observable } from "@purrphect/ui/lib/observable";
import { useSyncExternalStore } from "react";

export type MimiSide = "nextLife" | "tricks";

const side = observable<MimiSide>("nextLife");

export const showMimiSide = side.write;

export const shownMimiSide = side.read;

export const useMimiSide = () => useSyncExternalStore(side.subscribe, side.read);
