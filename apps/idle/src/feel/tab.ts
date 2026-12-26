import { observable } from "@purrphect/ui/lib/observable";
import { useSyncExternalStore } from "react";

export type Tab = "team" | "mimi" | "finds";

const tab = observable<Tab>("team");

export const showTab = tab.write;

export const shownTab = tab.read;

export const useTab = () => useSyncExternalStore(tab.subscribe, tab.read);
