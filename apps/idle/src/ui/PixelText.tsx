import { cn } from "@purrphect/ui/lib/utils";
import { Text, type TextProps } from "react-native";

const FONT_GRID = 1400 / 75;

export function PixelText({ big = false, className, style, ...props }: TextProps & { big?: boolean }) {
  const fontSize = big ? 2 * FONT_GRID : FONT_GRID;
  return (
    <Text
      allowFontScaling={false}
      className={cn("font-pixel text-ink", className)}
      style={[{ fontSize, lineHeight: fontSize * 1.15 }, style]}
      {...props}
    />
  );
}
