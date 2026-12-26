import { sideOf } from "./sideOf";

export type MimiSide = "nextLife" | "tricks";

export const { show: showMimiSide, shown: shownMimiSide, useShown: useMimiSide } = sideOf<MimiSide>("nextLife");
