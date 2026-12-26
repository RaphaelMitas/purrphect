import { useState } from "react";
import { AccessibilityInfo, PixelRatio, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
} from "react-native-reanimated";
import { Canvas, createPicture, Picture } from "react-native-skia";
import { scheduleOnRN } from "react-native-worklets";
import type { FollowerId } from "@/game/config";
import { useT } from "@/i18n/language";
import { block, brushOn, COLOURS } from "@/parcels/brush";
import { feelCue } from "@/parcels/cues";
import { between } from "@/parcels/easing";
import type { Cue } from "@/parcels/timing";
import { useArtwork } from "@/scene/artwork";
import { session } from "@/store/game";
import { markRoomShown } from "@/store/introductions";
import { BodyText } from "@/ui/BodyText";
import { PixelText } from "@/ui/PixelText";
import { drawOpening, drawPieces, drawSky, openingLasts } from "./paint";
import { piecesOfRoom, ROOM } from "./pieces";
import { whatRoomDoes } from "./roomWords";

const KNOCKS_MS = 700;
const LONGEST_STEP_MS = 50;
const ACCIDENTAL_TAP_MS = 350;
const MOVES_IN_MS = 260;
const WIDEST = 0.92;
const TALLEST = 0.46;
const LARGE = 700;
const FRAME = 4;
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
  const still = useReducedMotion();
  const density = PixelRatio.get();
  const [state] = useState(() => session.read().state);
  const [pieces] = useState(() => piecesOfRoom(state, id));
  const [isOpen, setIsOpen] = useState(false);
  const time = useSharedValue(-KNOCKS_MS);
  const largest = Math.min((width * WIDEST) / (ROOM.width + 2 * FRAME), (height * TALLEST) / ROOM.height);
  const points = Math.floor(largest * density) / density;
  const slot = { x: (width - ROOM.width * points) / 2, y: height * 0.42 - (ROOM.height * points) / 2, points };
  const scale = Math.min(width, height) >= LARGE ? 1.5 : 1;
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
      const edge = FRAME * points;
      drawSky(brush, width, points);
      block(brush, COLOURS.darkPaper, 1, [
        slot.x - edge,
        slot.y - edge,
        ROOM.width * points + 2 * edge,
        ROOM.height * points + 2 * edge,
      ]);
      drawOpening(brush, id, slot, time.value);
      drawPieces(brush, pieces, slot, still ? 0 : Math.max(0, since), between(since, 0, MOVES_IN_MS));
    }),
  );
  const words = useAnimatedStyle(() => ({ opacity: between(time.value - openingLasts, 0, MOVES_IN_MS) }));
  const goOn = () => {
    const now = time.value;
    if (isOpen && now > openingLasts + ACCIDENTAL_TAP_MS) onDone();
    if (isOpen || now < 0) return;
    time.value = openingLasts;
    opened();
  };
  return (
    <Pressable
      accessibilityViewIsModal
      accessibilityRole="button"
      accessibilityLabel={isOpen ? spoken : t.home.closed}
      testID="room"
      style={StyleSheet.absoluteFill}
      className="bg-night"
      onPress={goOn}
    >
      <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
        <Picture picture={picture} />
      </Canvas>
      <Animated.View
        pointerEvents="none"
        className="absolute inset-x-6 items-center gap-2"
        style={[{ top: slot.y + (ROOM.height + 2 * FRAME) * points + 12 }, words]}
      >
        <PixelText big scale={scale} className="text-center text-white">
          {t.home.names[id]}
        </PixelText>
        <BodyText className="max-w-md text-center text-white" style={{ fontSize: 15 * scale, lineHeight: 21 * scale }}>
          {line}
        </BodyText>
        <View className="h-1" />
        <PixelText scale={scale} className="text-center text-glow">
          {t.parcels.goOn}
        </PixelText>
      </Animated.View>
    </Pressable>
  );
}
