import { useState } from "react";
import { PixelRatio, Pressable, View } from "react-native";
import { useDerivedValue, useFrameCallback, useReducedMotion, useSharedValue } from "react-native-reanimated";
import { Canvas, createPicture, Picture } from "react-native-skia";
import { ask } from "@/feel/question";
import type { FollowerId } from "@/game/config";
import { nextRoom, openRooms, parcelsToRoom, roomIds, roomOpen } from "@/game/rooms";
import type { GameState } from "@/game/state";
import { useT } from "@/i18n/language";
import { brushOn } from "@/parcels/brush";
import { whole } from "@/parcels/layout";
import { useArtwork } from "@/scene/artwork";
import { session } from "@/store/game";
import { drawHouse } from "./paint";
import { HOUSE, piecesOfHouse, placeSomewhereNew, ROOM, ROOMS, type Whereabouts } from "./pieces";
import { whatRoomDoes } from "./roomWords";

const MOST_POINTS = 3;
const REDRAWN_EVERY_MS = 80;
const SEEN_ABOVE = 14;

let lastSeen: Whereabouts | null = null;

function findMimi() {
  lastSeen = placeSomewhereNew(session.read().state, lastSeen, Math.random());
  return lastSeen;
}

const mostInteresting = (state: GameState) => openRooms(state).at(-1) ?? nextRoom(state) ?? "mouse";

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

function Drawing({ width, points, mimi }: { width: number; points: number; mimi: Whereabouts | null }) {
  const { rooms: image } = useArtwork();
  const still = useReducedMotion();
  const density = PixelRatio.get();
  const [pieces] = useState(() => piecesOfHouse(session.read().state, mimi));
  const time = useSharedValue(0);
  useFrameCallback(({ timeSinceFirstFrame }) => {
    "worklet";
    if (timeSinceFirstFrame - time.value >= REDRAWN_EVERY_MS) time.value = timeSinceFirstFrame;
  }, !still);
  const picture = useDerivedValue(() =>
    createPicture((canvas) => {
      "worklet";
      drawHouse(brushOn(canvas, image, density), pieces, { x: width / 2, y: 0, points }, width, time.value);
    }),
  );
  return (
    <Canvas style={{ width, height: HOUSE.height * points }} pointerEvents="none">
      <Picture picture={picture} />
    </Canvas>
  );
}

export function House({ visited, scrollTo }: { visited: FollowerId | null; scrollTo: (y: number) => void }) {
  const [width, setWidth] = useState(0);
  const [mimi] = useState(findMimi);
  const [room] = useState(() => visited ?? mimi?.room ?? mostInteresting(session.read().state));
  const density = PixelRatio.get();
  const points = Math.min(MOST_POINTS, whole(width / HOUSE.width, density));
  return (
    <View
      className="-mx-2.5 overflow-hidden"
      style={{ minHeight: HOUSE.height }}
      onLayout={({ nativeEvent: { layout } }) => {
        setWidth(layout.width);
        if (width > 0) scrollTo(layout.y + (ROOMS[room].y - SEEN_ABOVE) * points);
      }}
    >
      {width > 0 && (
        <>
          <Drawing width={width} points={points} mimi={mimi} />
          {roomIds.map((id) => (
            <Door key={id} id={id} points={points} left={width / 2} />
          ))}
        </>
      )}
    </View>
  );
}
