import { useHoverGesture } from "react-native-gesture-handler";

export interface Point {
  x: number;
  y: number;
}

export function useHover(onHover: (at: Point | null) => void, testID?: string) {
  return useHoverGesture({
    testID,
    runOnJS: true,
    onActivate: onHover,
    onUpdate: onHover,
    onFinalize: () => onHover(null),
  });
}
