import { observable } from "@purrphect/ui/lib/observable";
import { useSyncExternalStore } from "react";

export type FindsSide = "forms" | "finds" | "home";

const side = observable<FindsSide>("finds");

export const showFindsSide = side.write;

export const shownFindsSide = side.read;

export const useFindsSide = () => useSyncExternalStore(side.subscribe, side.read);
