import type { ReactNode } from "react";
import { Pressable, type ViewStyle } from "react-native";
import { PixelPanel } from "./PixelPanel";
import type { ToneName } from "./tones";

export function PixelButton({
  label,
  tone = "mint",
  disabled = false,
  selected,
  role = "button",
  className,
  style,
  onPress,
  children,
}: {
  label: string;
  tone?: ToneName;
  disabled?: boolean;
  selected?: boolean;
  role?: "button" | "tab" | "radio";
  className?: string;
  style?: ViewStyle;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={label}
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      style={[{ minHeight: 44 }, style]}
      onPress={onPress}
    >
      {({ pressed }) => (
        <PixelPanel tone={disabled ? "asleep" : tone} pressed={pressed} className={className} style={{ flexGrow: 1 }}>
          {children}
        </PixelPanel>
      )}
    </Pressable>
  );
}
