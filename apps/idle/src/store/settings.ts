import { useSyncExternalStore } from "react";
import { observable } from "@/lib/observable";
import { disk } from "./disk";

const switches = { sound: observable(isOn("sound")), haptics: observable(isOn("haptics")) };

export type Switch = keyof typeof switches;

function isOn(key: string) {
  return disk.read(`settings.${key}`) !== "off";
}

export const switchedOn = (key: Switch) => switches[key].read();

export const useSwitch = (key: Switch) => useSyncExternalStore(switches[key].subscribe, switches[key].read);

export function flip(key: Switch, on: boolean) {
  disk.write(`settings.${key}`, on ? "on" : "off");
  switches[key].write(on);
}
