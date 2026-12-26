import { useSyncExternalStore } from "react";
import type { GameState } from "@/game/state";
import { disk } from "./disk";
import { createSession } from "./session";

type Primitive = string | number | boolean | null;

export const session = createSession({ disk, now: Date.now, random: Math.random });

export const useGame = <T extends Primitive>(select: (state: GameState) => T): T =>
  useSyncExternalStore(session.subscribe, () => select(session.read().state));

export const useAbsence = () => useSyncExternalStore(session.subscribe, () => session.read().absence);

export const useTrouble = () => useSyncExternalStore(session.subscribe, () => session.read().trouble);
