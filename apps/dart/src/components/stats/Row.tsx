import { Icon } from "@purrphect/ui/icon";
import { cn } from "@purrphect/ui/lib/utils";
import { Text } from "@purrphect/ui/text";
import { ChevronRight } from "lucide-react-native";
import { type ReactNode, useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import { SegmentChips } from "@/components/SegmentChip";
import type { Segment } from "@/game/segments";
import { useHover } from "@/hooks/useHover";
import { useHighlight } from "./StatsData";

export function Row({
  onPress,
  playerId,
  selected,
  chevron = true,
  className,
  accessibilityLabel,
  children,
}: {
  onPress: () => void;
  playerId?: string;
  selected?: boolean;
  chevron?: boolean;
  className?: string;
  accessibilityLabel?: string;
  children: ReactNode;
}) {
  const [hovered, setHovered] = useState(false);
  const { setHighlighted } = useHighlight();
  const hover = useHover((x) => {
    setHovered(x !== null);
    if (playerId) setHighlighted(x === null ? null : playerId);
  });
  useEffect(() => () => setHighlighted((now) => (now === playerId ? null : now)), [playerId, setHighlighted]);
  return (
    <GestureDetector gesture={hover}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ selected }}
        onPress={onPress}
        className={cn(
          "-mx-2 min-h-12 flex-row items-center gap-2.5 rounded-2xl px-2 py-1 active:bg-pink-soft",
          className,
          hovered && "bg-muted",
          selected && "bg-pink-soft",
        )}
      >
        {children}
        {chevron && <Icon as={ChevronRight} className="size-4 text-muted-foreground" />}
      </Pressable>
    </GestureDetector>
  );
}

export function PickedRow({
  hint,
  onPress,
  children,
}: {
  hint: string;
  onPress: (() => void) | undefined;
  children: ReactNode;
}) {
  return (
    <View className="mt-1 min-h-12 justify-center">
      {onPress ? (
        <Row onPress={onPress} className="mx-0 bg-background">
          {children}
        </Row>
      ) : (
        <Text className="text-xs text-muted-foreground">{hint}</Text>
      )}
    </View>
  );
}

export function RowText({ title, darts, children }: { title: string; darts?: Segment[]; children?: string }) {
  return (
    <View className="flex-1 flex-row flex-wrap items-center gap-x-2.5 gap-y-1">
      <View className="max-w-full grow">
        <Text className="font-nunito-black text-base leading-5">{title}</Text>
        {children && <Text className="text-xs text-muted-foreground">{children}</Text>}
      </View>
      {darts && <SegmentChips darts={darts} />}
    </View>
  );
}
