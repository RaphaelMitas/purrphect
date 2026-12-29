import { useLayoutSize } from "@purrphect/ui/hooks/use-layout-size";
import { cn } from "@purrphect/ui/lib/utils";
import { Text } from "@purrphect/ui/text";
import * as Haptics from "expo-haptics";
import { useRef, useState } from "react";
import { type GestureResponderEvent, type NativeTouchEvent, View } from "react-native";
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

interface Finger {
  id: number;
  padLeft: number;
  padTop: number;
  segment: Segment | null;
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
  const finger = useRef<Finger | null>(null);
  const size = Math.floor(Math.min(width, height));
  const scale = (2 * BOARD_RADIUS) / size;

  const aim = (to: Finger, { pageX, pageY }: NativeTouchEvent) => {
    const x = pageX - to.padLeft;
    const y = pageY - to.padTop;
    const onPad = x >= 0 && y >= 0 && x <= width && y <= height;
    const segment = onPad ? hitTest((x - width / 2) * scale, (y - height / 2) * scale) : null;
    if (segment && segment !== finger.current?.segment) void Haptics.selectionAsync();
    finger.current = { ...to, segment };
    setPress(segment && { segment, x, y });
  };

  const release = () => {
    finger.current = null;
    setPress(null);
  };

  const aimingTouch = (e: GestureResponderEvent) =>
    e.nativeEvent.changedTouches.find((touch) => touch.identifier === finger.current?.id);

  const followNewest = (e: GestureResponderEvent) => {
    const touch = e.nativeEvent.changedTouches.at(-1);
    if (!touch) return;
    const { identifier, pageX, pageY, locationX, locationY } = touch;
    aim({ id: identifier, padLeft: pageX - locationX, padTop: pageY - locationY, segment: null }, touch);
  };

  const track = (e: GestureResponderEvent) => {
    const touch = aimingTouch(e);
    if (touch && finger.current) aim(finger.current, touch);
  };

  const commit = (e: GestureResponderEvent) => {
    if (!aimingTouch(e)) return;
    const segment = finger.current?.segment;
    release();
    if (segment) {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onDart(segment);
    }
  };

  const cancel = (e: GestureResponderEvent) => {
    if (aimingTouch(e)) release();
  };

  return (
    <>
      <View
        testID="board"
        pointerEvents="box-only"
        className="flex-1 items-center justify-center rounded-3xl bg-muted"
        onLayout={onLayout}
        onTouchStart={followNewest}
        onTouchMove={track}
        onTouchEnd={commit}
        onTouchCancel={cancel}
      >
        {CORNERS.map((corner) => (
          <Text key={corner} className={cn("absolute font-nunito-black text-sm text-muted-foreground", corner)}>
            {t.miss}
          </Text>
        ))}
        {size > 0 && <DartBoard size={size} plan={plan} highlight={press?.segment} />}
        {press && (
          <View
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
