import {
  useExclusiveGestures,
  usePanGesture,
  useSimultaneousGestures,
  useTapGesture,
} from "react-native-gesture-handler";
import { type Point, useHover } from "./useHover";

export function usePointing(onPoint: (at: Point | null) => void, onPick: (at: Point) => void) {
  const hover = useHover(onPoint, "plot-hover");
  const pan = usePanGesture({
    testID: "plot-pan",
    runOnJS: true,
    activeOffsetX: [-6, 6],
    failOffsetY: [-12, 12],
    onActivate: onPoint,
    onUpdate: onPoint,
    onDeactivate: onPick,
    onFinalize: () => onPoint(null),
  });
  const tap = useTapGesture({ testID: "plot-tap", runOnJS: true, onActivate: onPick });
  return useSimultaneousGestures(hover, useExclusiveGestures(pan, tap));
}
