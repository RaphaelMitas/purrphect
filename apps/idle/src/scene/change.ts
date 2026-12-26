import type { SharedValue } from "react-native-reanimated";
import { scheduleOnUI } from "react-native-worklets";

export function change<T, Args extends unknown[]>(
  shared: SharedValue<T>,
  edit: (current: T, ...args: Args) => void,
  ...args: Args
) {
  scheduleOnUI(() => {
    "worklet";
    shared.modify((current) => {
      "worklet";
      edit(current, ...args);
      return current;
    });
  });
}
