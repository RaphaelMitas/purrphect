import { useLayoutSize } from "@purrphect/ui/hooks/use-layout-size";
import { Text } from "@purrphect/ui/text";
import * as Haptics from "expo-haptics";
import { useRef, useState } from "react";
import { type GestureResponderEvent, View } from "react-native";
import { DartBoard } from "@/components/DartBoard";
import { SegmentChip } from "@/components/SegmentChip";
import { UndoKey } from "@/components/UndoKey";
import { BOARD_RADIUS, hitTest } from "@/game/board";
import { info, type Segment } from "@/game/segments";
import { useT } from "@/i18n/LanguageProvider";

interface Press {
  segment: Segment;
  x: number;
  y: number;
}

const LOUPE_WIDTH = 130;
const CORNERS = ["left-3 top-2", "right-3 top-2", "bottom-2 left-3", "bottom-2 right-3"];

export function BoardPad({
  plan,
  last,
  onDart,
  onUndo,
}: {
  plan: readonly Segment[];
  last: Segment | undefined;
  onDart: (segment: Segment) => void;
  onUndo: () => void;
}) {
  const t = useT();
  const [{ width, height }, onLayout] = useLayoutSize();
  const [press, setPress] = useState<Press | null>(null);
  const aimed = useRef<Segment | null>(null);
  const size = Math.floor(Math.min(width, height));
  const scale = (2 * BOARD_RADIUS) / size;

  const aim = (next: Press | null) => {
    aimed.current = next?.segment ?? null;
    setPress(next);
  };

  const track = (e: GestureResponderEvent) => {
    const { locationX: x, locationY: y } = e.nativeEvent;
    if (x < 0 || y < 0 || x > width || y > height) {
      aim(null);
      return;
    }
    const segment = hitTest((x - width / 2) * scale, (y - height / 2) * scale);
    if (segment !== aimed.current) void Haptics.selectionAsync();
    aim({ segment, x, y });
  };

  const commit = () => {
    const segment = aimed.current;
    aim(null);
    if (segment) {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onDart(segment);
    }
  };

  return (
    <>
      <View
        testID="board"
        className="flex-1 items-center justify-center rounded-3xl bg-muted"
        onLayout={onLayout}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={track}
        onResponderMove={track}
        onResponderRelease={commit}
        onResponderTerminate={() => aim(null)}
      >
        {CORNERS.map((corner) => (
          <View key={corner} pointerEvents="none" className={`absolute ${corner}`}>
            <Text className="font-nunito-black text-sm text-muted-foreground">{t.miss}</Text>
          </View>
        ))}
        {size > 0 && (
          <View pointerEvents="none">
            <DartBoard size={size} plan={plan} highlight={press?.segment} />
          </View>
        )}
        {press && (
          <View
            pointerEvents="none"
            className="absolute flex-row items-center gap-2 rounded-2xl bg-foreground py-2 pl-2 pr-3"
            style={{
              left: Math.min(Math.max(press.x - 60, 0), width - LOUPE_WIDTH),
              top: press.y < 110 ? press.y + 40 : press.y - 96,
            }}
          >
            <SegmentChip segment={press.segment} size="lg" />
            <Text className="font-nunito-black text-2xl text-background">{info(press.segment).value}</Text>
          </View>
        )}
      </View>
      <UndoKey last={last} onUndo={onUndo} />
    </>
  );
}
