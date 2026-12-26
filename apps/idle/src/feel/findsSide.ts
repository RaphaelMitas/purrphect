import { observable } from "@purrphect/ui/lib/observable";
import { useSyncExternalStore } from "react";

export type FindsSide = "forms" | "finds";

const side = observable<FindsSide | null>(null);

export const showFindsSide = side.write;

export const useFindsSide = () => useSyncExternalStore(side.subscribe, side.read);
