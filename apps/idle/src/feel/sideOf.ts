import { observable } from "@purrphect/ui/lib/observable";
import { useSyncExternalStore } from "react";

export function sideOf<Side extends string>(first: Side) {
  const side = observable(first);
  return { show: side.write, shown: side.read, useShown: () => useSyncExternalStore(side.subscribe, side.read) };
}
