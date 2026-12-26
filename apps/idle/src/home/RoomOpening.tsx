import { useState } from "react";
import {
  AccessibilityInfo,
  PixelRatio,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Canvas, createPicture, Picture } from "react-native-skia";
import { scheduleOnRN } from "react-native-worklets";
import type { FollowerId } from "@/game/config";
import { useT } from "@/i18n/language";
import { brushOn, veiled } from "@/parcels/brush";
import { feelCue } from "@/parcels/cues";
import { between } from "@/parcels/easing";
import { textScaleOn, whole } from "@/parcels/layout";
import type { Cue } from "@/parcels/timing";
import { useArtwork } from "@/scene/artwork";
import { session } from "@/store/game";
import { markRoomShown } from "@/store/introductions";
import { BodyText } from "@/ui/BodyText";
import { PixelText } from "@/ui/PixelText";
import { TONES } from "@/ui/tones";
import { drawHouse, drawOpening, drawPieces, openingLasts } from "./paint";
import { piecesOfHouse, piecesOfRoom, ROOM, ROOMS } from "./pieces";
import { whatRoomDoes } from "./roomWords";

const KNOCKS_MS = 700;
const LONGEST_STEP_MS = 50;
const STAYS_AT_LEAST_MS = 1600;
const MOVES_IN_MS = 260;
const WIDEST = 0.86;
const TALLEST = 0.46;
const BELOW_ROOM = 20;
const DIMMED = 0.72;
const CUES: { at: number; cue: Cue }[] = [
  { at: 0, cue: "rip" },
  { at: 90, cue: "rip" },
  { at: 180, cue: "rip" },
  { at: 380, cue: "give" },
  { at: 700, cue: "land" },
  { at: 1130, cue: "revealRare" },
];

export function RoomOpening({ id, onDone }: { id: FollowerId; onDone: () => void }) {
  const t = useT();
  const { rooms: image } = useArtwork();
  const { width, height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const still = useReducedMotion();
  const density = PixelRatio.get();
  const [state] = useState(() => session.read().state);
  const [pieces] = useState(() => piecesOfRoom(state, id));
  const [house] = useState(() => piecesOfHouse(state, null));
  const [isOpen, setIsOpen] = useState(false);
  const [cardHeight, setCardHeight] = useState(0);
  const time = useSharedValue(-KNOCKS_MS);
  const points = whole(Math.min((width * WIDEST) / ROOM.width, (height * TALLEST) / ROOM.height), density);
  const slot = { x: (width - ROOM.width * points) / 2, y: height * 0.42 - (ROOM.height * points) / 2, points };
  const around = { x: slot.x - ROOMS[id].x * points, y: slot.y - ROOMS[id].y * points, points };
  const scale = textScaleOn(width, height);
  const line = `${t.home.movesIn[id]} ${whatRoomDoes(state, id, t)}`;
  const spoken = `${t.home.names[id]}. ${line} ${t.parcels.goOn}`;

  const opened = () => {
    setIsOpen(true);
    markRoomShown(id);
    AccessibilityInfo.announceForAccessibility(spoken);
  };
  useFrameCallback(({ timeSincePreviousFrame }) => {
    "worklet";
    const before = time.value;
    const isClosed = before < openingLasts;
    const now = isClosed && still ? openingLasts : before + Math.min(timeSincePreviousFrame ?? 0, LONGEST_STEP_MS);
    time.value = now;
    for (const { at, cue } of CUES) if (!still && before < at && now >= at) scheduleOnRN(feelCue, cue);
    if (isClosed && now >= openingLasts) scheduleOnRN(opened);
  });
  const picture = useDerivedValue(() =>
    createPicture((canvas) => {
      "worklet";
      const brush = brushOn(canvas, image, density);
      const since = time.value - openingLasts;
      veiled(brush, DIMMED, () => {
        "worklet";
        drawHouse(brush, house, around, width, 0);
      });
      drawOpening(brush, id, slot, time.value);
      drawPieces(brush, pieces, slot, still ? 0 : Math.max(0, since), between(since, 0, MOVES_IN_MS));
    }),
  );
  const words = useAnimatedStyle(() => ({ opacity: between(time.value - openingLasts, 0, MOVES_IN_MS) }));
  const invitation = useAnimatedStyle(() => ({
    opacity: between(time.value - openingLasts, STAYS_AT_LEAST_MS, MOVES_IN_MS),
  }));
  const goOn = () => {
    const now = time.value;
    if (isOpen && now > openingLasts + STAYS_AT_LEAST_MS) onDone();
    if (isOpen || now < 0) return;
    time.value = openingLasts;
    opened();
  };
  return (
    <View accessibilityViewIsModal style={StyleSheet.absoluteFill} className="bg-night">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={isOpen ? spoken : t.home.closed}
        testID="room"
        style={StyleSheet.absoluteFill}
        onPress={goOn}
      >
        <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
          <Picture picture={picture} />
        </Canvas>
      </Pressable>
      <Animated.View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        className="absolute self-center border-2 bg-night"
        style={[
          {
            top: Math.min(slot.y + ROOM.height * points + BELOW_ROOM, height - cardHeight - bottom),
            maxHeight: height - top - bottom,
            width: ROOM.width * points,
            borderColor: TONES.plum.light,
          },
          words,
        ]}
        onLayout={({ nativeEvent }) => setCardHeight(nativeEvent.layout.height)}
      >
        <ScrollView className="flex-initial" alwaysBounceVertical={false}>
          <Pressable className="items-center gap-2 px-4 pb-4 pt-3" onPress={goOn}>
            <PixelText big scale={scale} className="text-center text-white">
              {t.home.names[id]}
            </PixelText>
            <BodyText className="text-center text-white" style={{ fontSize: 15 * scale, lineHeight: 21 * scale }}>
              {line}
            </BodyText>
            <Animated.View style={invitation}>
              <PixelText scale={scale} className="mt-1 text-center text-glow">
                {t.parcels.goOn}
              </PixelText>
            </Animated.View>
          </Pressable>
        </ScrollView>
      </Animated.View>
    </View>
  );
}
