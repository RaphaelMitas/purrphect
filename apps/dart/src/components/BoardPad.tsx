import { useLayoutSize } from "@purrphect/ui/hooks/use-layout-size";
import { cn } from "@purrphect/ui/lib/utils";
import { Text } from "@purrphect/ui/text";
import * as Haptics from "expo-haptics";
import { useRef, useState } from "react";
import { type GestureResponderEvent, type NativeTouchEvent, View } from "react-native";
import { DartBoard } from "@/components/DartBoard";
import { PadSwitch } from "@/components/PadSwitch";
import { SegmentChip } from "@/components/SegmentChip";
import { UndoKey } from "@/components/UndoKey";
import { BOARD_RADIUS, hitTest } from "@/game/board";
import { info, type Segment } from "@/game/segments";
import { useT } from "@/i18n/LanguageProvider";

export interface PadProps {
  plan: readonly Segment[];
  last: Segment | undefined;
  onDart: (segment: Segment) => void;
  onUndo: () => void;
  onSwitch: () => void;
}

interface Press {
  segment: Segment;
  x: number;
  y: number;
}

const pressAt = (e: GestureResponderEvent, { pageX, pageY }: NativeTouchEvent): Press | null => {
  if (typeof e.currentTarget === "number") return null;
  const pad = e.currentTarget.getBoundingClientRect();
  const x = pageX - pad.left;
  const y = pageY - pad.top;
  if (x < 0 || y < 0 || x > pad.width || y > pad.height) return null;
  const scale = (2 * BOARD_RADIUS) / Math.min(pad.width, pad.height);
  return { segment: hitTest((x - pad.width / 2) * scale, (y - pad.height / 2) * scale), x, y };
};

const scores = (segment: Segment | undefined) => segment !== undefined && segment !== "Miss";

const LOUPE_WIDTH = 130;
const CORNERS = ["left-3 top-2", "right-3 top-2", "bottom-2 left-3", "bottom-2 right-3"];

export function BoardPad({ plan, last, onDart, onUndo, onSwitch }: PadProps) {
  const t = useT();
  const [{ width, height }, onLayout] = useLayoutSize();
  const [press, setPress] = useState<Press | null>(null);
  const finger = useRef<{ id: number; segment: Segment | undefined } | null>(null);
  const size = Math.floor(Math.min(width, height));

  const aim = (id: number, next: Press | null) => {
    if (next && next.segment !== finger.current?.segment) void Haptics.selectionAsync();
    finger.current = { id, segment: next?.segment };
    setPress(next);
  };

  const dropAim = () => {
    finger.current = null;
    setPress(null);
  };

  const aimingTouch = (e: GestureResponderEvent) =>
    e.nativeEvent.changedTouches.find((touch) => touch.identifier === finger.current?.id);

  const followNewest = (e: GestureResponderEvent) => {
    for (const touch of e.nativeEvent.changedTouches) {
      const next = pressAt(e, touch);
      if (scores(finger.current?.segment) && !scores(next?.segment)) continue;
      if (next) aim(touch.identifier, next);
      else dropAim();
    }
  };

  const track = (e: GestureResponderEvent) => {
    const touch = aimingTouch(e);
    if (touch) aim(touch.identifier, pressAt(e, touch));
  };

  const release = (e: GestureResponderEvent) => {
    if (!aimingTouch(e)) return;
    const segment = finger.current?.segment;
    dropAim();
    return segment;
  };

  const commit = (e: GestureResponderEvent) => {
    const segment = release(e);
    if (!segment) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onDart(segment);
  };

  const undo = () => {
    dropAim();
    onUndo();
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
        onTouchCancel={release}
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
      <View className="flex-row gap-2">
        <PadSwitch to="tiles" onPress={onSwitch} />
        <UndoKey last={last} onUndo={undo} />
      </View>
    </>
  );
}
