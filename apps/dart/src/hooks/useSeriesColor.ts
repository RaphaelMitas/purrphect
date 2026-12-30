import { usePalette } from "@purrphect/ui/lib/theme";
import { readableOn } from "@purrphect/ui/theme";
import { useCallback } from "react";

export function useSeriesColor(): (color: string) => string {
  const { card, dark } = usePalette();
  return useCallback((color) => readableOn(color, card, dark), [card, dark]);
}
