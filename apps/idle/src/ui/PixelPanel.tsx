import { cn } from "@purrphect/ui/lib/utils";
import type { ReactNode } from "react";
import { View, type ViewProps } from "react-native";
import { TONES, type Tone, type ToneName } from "./tones";

export function PixelPanel({
  tone = "paper",
  pressed = false,
  className,
  children,
  ...props
}: ViewProps & { tone?: ToneName; pressed?: boolean; children?: ReactNode }) {
  const { edge, fill, lip, light }: Tone = TONES[tone];
  return (
    <View style={{ transform: [{ translateY: pressed ? 2 : 0 }] }} {...props}>
      <View className="absolute inset-x-[2px] inset-y-0" style={{ backgroundColor: edge }} />
      <View className="absolute inset-x-0 inset-y-[2px]" style={{ backgroundColor: edge }} />
      <View className="absolute inset-[2px]" style={{ backgroundColor: fill }} />
      {!pressed && <View className="absolute inset-x-[2px] bottom-[2px] h-1" style={{ backgroundColor: lip }} />}
      {light && <View className="absolute inset-x-1 top-[2px] h-[2px]" style={{ backgroundColor: light }} />}
      <View className={cn("flex-1", className)}>{children}</View>
    </View>
  );
}
