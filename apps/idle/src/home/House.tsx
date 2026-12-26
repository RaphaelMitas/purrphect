import { useState } from "react";
import { PixelRatio, Pressable, View } from "react-native";
import { useDerivedValue, useFrameCallback, useReducedMotion, useSharedValue } from "react-native-reanimated";
import { Canvas, createPicture, Picture } from "react-native-skia";
import { ask } from "@/feel/question";
import type { FollowerId } from "@/game/config";
import { parcelsToRoom, roomIds, roomOpen } from "@/game/rooms";
import { useT } from "@/i18n/language";
import { brushOn } from "@/parcels/brush";
import { useArtwork } from "@/scene/artwork";
import { session } from "@/store/game";
import { drawPieces, drawSky } from "./paint";
import { HOUSE, piecesOfHouse, placeSomewhereNew, ROOM, ROOMS, type Whereabouts } from "./pieces";
import { whatRoomDoes } from "./roomWords";

const MOST_POINTS = 3;
const REDRAWN_EVERY_MS = 80;

let lastSeen: Whereabouts | null = null;

function findMimi() {
  lastSeen = placeSomewhereNew(session.read().state, lastSeen, Math.random());
  return lastSeen;
}

function Door({ id, points, left }: { id: FollowerId; points: number; left: number }) {
  const t = useT();
  const [state] = useState(() => session.read().state);
  const { x, y } = ROOMS[id];
  const isOpen = roomOpen(state, id);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        isOpen
          ? `${t.home.names[id]}. ${whatRoomDoes(state, id, t)}`
          : `${t.home.closed}. ${t.home.parcelsLeft(parcelsToRoom(state, id))}`
      }
      testID={`room-${id}`}
      style={{
        position: "absolute",
        left: left + x * points,
        top: y * points,
        width: ROOM.width * points,
        height: ROOM.height * points,
      }}
      onPress={() => ask({ room: id })}
    />
  );
}

function Drawing({ width, points }: { width: number; points: number }) {
  const { rooms: image } = useArtwork();
  const still = useReducedMotion();
  const density = PixelRatio.get();
  const [pieces] = useState(() => piecesOfHouse(session.read().state, findMimi()));
  const time = useSharedValue(0);
  useFrameCallback(({ timeSinceFirstFrame }) => {
    "worklet";
    if (timeSinceFirstFrame - time.value >= REDRAWN_EVERY_MS) time.value = timeSinceFirstFrame;
  }, !still);
  const picture = useDerivedValue(() =>
    createPicture((canvas) => {
      "worklet";
      const brush = brushOn(canvas, image, density);
      drawSky(brush, width, points);
      drawPieces(brush, pieces, { x: width / 2, y: 0, points }, time.value);
    }),
  );
  return (
    <Canvas style={{ width, height: HOUSE.height * points }} pointerEvents="none">
      <Picture picture={picture} />
    </Canvas>
  );
}

export function House() {
  const [width, setWidth] = useState(0);
  const density = PixelRatio.get();
  const points = Math.min(MOST_POINTS, Math.floor((width * density) / HOUSE.width) / density);
  return (
    <View
      className="-mx-2.5 overflow-hidden"
      style={{ minHeight: HOUSE.height }}
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
    >
      {points > 0 && (
        <>
          <Drawing width={width} points={points} />
          {roomIds.map((id) => (
            <Door key={id} id={id} points={points} left={width / 2} />
          ))}
        </>
      )}
    </View>
  );
}
