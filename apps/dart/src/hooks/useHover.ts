import { useHoverGesture } from "react-native-gesture-handler";

export function useHover(onHover: (x: number | null) => void, testID?: string) {
  return useHoverGesture({
    testID,
    runOnJS: true,
    onActivate: (e) => onHover(e.x),
    onUpdate: (e) => onHover(e.x),
    onFinalize: () => onHover(null),
  });
}
