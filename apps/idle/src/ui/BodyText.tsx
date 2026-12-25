import { Text } from "@purrphect/ui/text";
import type { ComponentProps } from "react";
import { LARGEST_TEXT } from "./PixelText";

export function BodyText(props: ComponentProps<typeof Text>) {
  return <Text maxFontSizeMultiplier={LARGEST_TEXT} {...props} />;
}
