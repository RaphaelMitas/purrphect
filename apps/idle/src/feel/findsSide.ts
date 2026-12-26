import { observable } from "@purrphect/ui/lib/observable";
import { useSyncExternalStore } from "react";
import type { FollowerId } from "@/game/config";
import { sideOf } from "./sideOf";

export type FindsSide = "forms" | "finds" | "home";

export const { show: showFindsSide, shown: shownFindsSide, useShown: useFindsSide } = sideOf<FindsSide>("finds");

const visited = observable<FollowerId | null>(null);

export const visitRoom = visited.write;

export const useVisitedRoom = () => useSyncExternalStore(visited.subscribe, visited.read);
