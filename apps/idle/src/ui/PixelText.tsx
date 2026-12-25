import { cn } from "@purrphect/ui/lib/utils";
import { Text, type TextProps } from "react-native";

const FONT_GRID = 1400 / 75;
const LARGEST_HEADING = 1.2;
export const LARGEST_TEXT = 1.5;

export function PixelText({
  big = false,
  scale = 1,
  className,
  style,
  ...props
}: TextProps & { big?: boolean; scale?: number }) {
  const fontSize = (big ? 2 * FONT_GRID : FONT_GRID) * scale;
  return (
    <Text
      maxFontSizeMultiplier={big ? LARGEST_HEADING : LARGEST_TEXT}
      className={cn("font-pixel text-ink", className)}
      style={[{ fontSize, lineHeight: fontSize * 1.15 }, style]}
      {...props}
    />
  );
}
