import { Icon } from "@purrphect/ui/icon";
import { cn } from "@purrphect/ui/lib/utils";
import { Text } from "@purrphect/ui/text";
import { ChevronRight } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { Pressable, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import { useHover } from "@/hooks/useHover";
import { useHighlight } from "./StatsData";

export function Row({
  onPress,
  playerId,
  selected,
  chevron = true,
  className,
  children,
}: {
  onPress: () => void;
  playerId?: string;
  selected?: boolean;
  chevron?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const [hovered, setHovered] = useState(false);
  const { setHighlighted } = useHighlight();
  const hover = useHover((x) => {
    setHovered(x !== null);
    if (playerId) setHighlighted(x === null ? null : playerId);
  });
  return (
    <GestureDetector gesture={hover}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected }}
        onPress={onPress}
        className={cn(
          "-mx-2 min-h-12 flex-row items-center gap-2.5 rounded-2xl px-2 py-1 active:bg-pink-soft",
          hovered && "bg-muted",
          selected && "bg-pink-soft",
          className,
        )}
      >
        {children}
        {chevron && <Icon as={ChevronRight} className="size-4 text-muted-foreground" />}
      </Pressable>
    </GestureDetector>
  );
}

export function RowText({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <View className="flex-1">
      <Text className="font-nunito-black text-base leading-5">{title}</Text>
      {typeof children === "string" ? <Text className="text-xs text-muted-foreground">{children}</Text> : children}
    </View>
  );
}
