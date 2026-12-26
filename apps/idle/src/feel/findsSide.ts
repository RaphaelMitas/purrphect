import { observable } from "@purrphect/ui/lib/observable";
import { useSyncExternalStore } from "react";
import type { FollowerId } from "@/game/config";

export type FindsSide = "forms" | "finds" | "home";

const side = observable<FindsSide>("finds");

export const showFindsSide = side.write;

export const shownFindsSide = side.read;

export const useFindsSide = () => useSyncExternalStore(side.subscribe, side.read);

const visited = observable<FollowerId | null>(null);

export const visitRoom = visited.write;

export const useVisitedRoom = () => useSyncExternalStore(visited.subscribe, visited.read);
