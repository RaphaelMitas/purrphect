import type { ComponentProps } from "react";
import { PixelButton } from "./PixelButton";
import { PixelText } from "./PixelText";

export function TextButton({
  text,
  label = text,
  ...props
}: Omit<ComponentProps<typeof PixelButton>, "label" | "className" | "children"> & { text: string; label?: string }) {
  return (
    <PixelButton label={label} className="items-center justify-center px-2 pb-1" {...props}>
      <PixelText className={props.selected === false ? "text-center text-faded" : "text-center"}>{text}</PixelText>
    </PixelButton>
  );
}
