import { usePalette } from "@purrphect/ui/lib/theme";
import { readableOn } from "@purrphect/ui/theme";

export function useSeriesColor(): (color: string) => string {
  const { card, dark } = usePalette();
  return (color) => readableOn(color, card, dark);
}
