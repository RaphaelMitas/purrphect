import { Button } from "@purrphect/ui/button";
import { Icon } from "@purrphect/ui/icon";
import { cn } from "@purrphect/ui/lib/utils";
import { Text } from "@purrphect/ui/text";
import { Undo2 } from "lucide-react-native";
import { SegmentChip, segmentName } from "@/components/SegmentChip";
import type { Segment } from "@/game/segments";
import { useT } from "@/i18n/LanguageProvider";

export function UndoKey({
  last,
  onUndo,
  compact,
}: {
  last: Segment | undefined;
  onUndo: () => void;
  compact?: boolean;
}) {
  const t = useT();
  return (
    <Button
      variant="ghost"
      className={cn("h-12 rounded-2xl border-2 border-border sm:h-12", compact ? "flex-[1.3] px-1" : "flex-1")}
      accessibilityLabel={last ? `${t.undo} ${segmentName(t, last)}` : t.undo}
      disabled={!last}
      onPress={onUndo}
    >
      <Icon as={Undo2} size={18} className="text-muted-foreground" />
      {!compact && (
        <Text
          className="shrink font-nunito-bold text-base text-muted-foreground"
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {t.undo}
        </Text>
      )}
      {last && <SegmentChip segment={last} size="sm" />}
    </Button>
  );
}
