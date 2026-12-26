import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { AppState, PixelRatio, StyleSheet, View } from "react-native";
import { type SharedValue, useDerivedValue, useFrameCallback, useSharedValue } from "react-native-reanimated";
import {
  Atlas,
  Canvas,
  ColorMatrix,
  Fill,
  Group,
  Image,
  Rect,
  type SkImage,
  useRectBuffer,
  useRSXformBuffer,
} from "react-native-skia";
import { scheduleOnRN } from "react-native-worklets";
import type { PlaceId } from "@/game/config";
import { NEAREST, useArtwork } from "./artwork";
import { cameraFor } from "./camera";
import { cosmicColours, PLAIN_COLOURS } from "./cosmic";
import type { Drawn } from "./drawn";
import { drawBefore, drawBehind, drawCat, drawEffects, drawLight, drawPorters, drawWalkers } from "./layout";
import { isDark, placeFall, shakeOf } from "./reset";
import { endMoment, endTidying, paused, showStage, world } from "./scene";
import { VIEW } from "./scenery";
import { drawKneading, drawSunbeam, drawSunOnTheFloor } from "./wearing";
import { isLively, step } from "./world";

const NIGHT = "#140C28";
const LONGEST_STEP_MS = 100;
const QUIET_STEP_MS = 30;
const EVOLUTION_DIM = 0.5;
const POPUP_MARGIN = 2;

function Sprites({ image, drawn, most }: { image: SkImage; drawn: SharedValue<Drawn[]>; most: number }) {
  const sprites = useRectBuffer(most, (rect, i) => {
    "worklet";
    const sprite = drawn.value[i];
    if (sprite) rect.setXYWH(sprite.frame.x, sprite.frame.y, sprite.frame.w, sprite.frame.h);
  });
  const transforms = useRSXformBuffer(most, (transform, i) => {
    "worklet";
    const sprite = drawn.value[i];
    transform.set(sprite ? 1 : 0, 0, sprite?.left ?? 0, sprite?.top ?? 0);
  });
  return <Atlas image={image} sprites={sprites} transforms={transforms} sampling={NEAREST} />;
}

function Scenery({ image }: { image: SkImage }) {
  return (
    <Image
      image={image}
      x={-VIEW.originX}
      y={0}
      width={VIEW.width}
      height={VIEW.height}
      fit="fill"
      sampling={NEAREST}
    />
  );
}

export function Stage({
  place,
  onReveal,
  onClatter,
  onStack,
}: {
  place: PlaceId;
  onReveal: () => void;
  onClatter: () => void;
  onStack: (parcels: number) => void;
}) {
  const { atlas, parcels, places, tricks } = useArtwork();
  const size = useSharedValue({ width: 0, height: 0 });
  const waited = useSharedValue(0);
  const reported = useSharedValue(-1);
  const [visit, setVisit] = useState(0);
  const density = PixelRatio.get();

  const frames = useFrameCallback(({ timeSincePreviousFrame }) => {
    "worklet";
    if (paused.value) return;
    waited.value += Math.min(timeSincePreviousFrame ?? 0, LONGEST_STEP_MS);
    if (!isLively(world.value) && waited.value < QUIET_STEP_MS) return;
    const ms = waited.value;
    waited.value = 0;
    world.modify((current) => {
      "worklet";
      const { revealed, settled, clatters, stacked, tidied } = step(current, ms);
      if (revealed) scheduleOnRN(onReveal);
      if (clatters) scheduleOnRN(onClatter);
      if (stacked !== reported.value) {
        reported.value = stacked;
        scheduleOnRN(onStack, stacked);
      }
      if (settled) scheduleOnRN(endMoment);
      if (tidied) scheduleOnRN(endTidying);
      return current;
    });
  }, false);

  useFocusEffect(
    useCallback(() => {
      const follow = () => frames.setActive(AppState.currentState === "active");
      setVisit((count) => count + 1);
      showStage(true);
      follow();
      const listener = AppState.addEventListener("change", follow);
      return () => {
        listener.remove();
        frames.setActive(false);
        showStage(false);
      };
    }, [frames]),
  );

  const camera = useDerivedValue(() => cameraFor(world.value.form, size.value.width, size.value.height, density));
  const transform = useDerivedValue(() => {
    const { scale, x, y } = camera.value;
    return [{ translateX: x + shakeOf(world.value) * scale }, { translateY: y }, { scale }];
  });
  const cat = useDerivedValue(() => drawCat(world.value));
  const kneading = useDerivedValue(() => drawKneading(world.value));
  const sunbeam = useDerivedValue(() => drawSunbeam(world.value));
  const sunOnTheFloor = useDerivedValue(() => drawSunOnTheFloor(world.value));
  const rightwards = useDerivedValue(() => drawWalkers(world.value, 1));
  const leftwards = useDerivedValue(() => drawWalkers(world.value, -1));
  const behind = useDerivedValue(() => drawBehind(world.value));
  const before = useDerivedValue(() => drawBefore(world.value));
  const cargoRightwards = useDerivedValue(() => drawPorters(world.value, 1));
  const cargoLeftwards = useDerivedValue(() => drawPorters(world.value, -1));
  const effects = useDerivedValue(() =>
    drawEffects(world.value, Math.floor(size.value.width / 2 / camera.value.scale) - POPUP_MARGIN),
  );
  const light = useDerivedValue(() => drawLight(world.value));
  const fall = useDerivedValue(() => [{ translateY: placeFall(world.value) }]);
  const colours = useDerivedValue(() => {
    const { cosmic, form } = world.value;
    return cosmic.includes(form) ? cosmicColours(form) : PLAIN_COLOURS;
  });
  const dim = useDerivedValue(() => {
    const { evolving, form } = world.value;
    return (evolving && form !== evolving.to) || isDark(world.value) ? EVOLUTION_DIM : 0;
  });
  const undimmed = useDerivedValue(() => 1 - dim.value);
  const layers = places.find(({ id }) => id === place);

  return (
    <View
      style={StyleSheet.absoluteFill}
      onLayout={({ nativeEvent }) => {
        size.value = nativeEvent.layout;
      }}
    >
      <Canvas key={visit} style={StyleSheet.absoluteFill}>
        <Fill color={NIGHT} />
        <Group transform={transform}>
          <Group transform={fall}>{layers && <Scenery image={layers.back} />}</Group>
          <Rect x={-VIEW.originX} y={0} width={VIEW.width} height={VIEW.height} color={NIGHT} opacity={dim} />
          <Sprites image={parcels} drawn={behind} most={2} />
          <Sprites image={tricks} drawn={sunOnTheFloor} most={1} />
          <Sprites image={atlas} drawn={light} most={1} />
          <Group>
            <ColorMatrix matrix={colours} />
            <Sprites image={atlas} drawn={cat} most={1} />
            <Sprites image={tricks} drawn={kneading} most={1} />
          </Group>
          <Sprites image={tricks} drawn={sunbeam} most={1} />
          <Sprites image={atlas} drawn={rightwards} most={5} />
          <Sprites image={parcels} drawn={cargoRightwards} most={1} />
          <Group transform={[{ scaleX: -1 }]}>
            <Sprites image={atlas} drawn={leftwards} most={5} />
            <Sprites image={parcels} drawn={cargoLeftwards} most={1} />
          </Group>
          <Sprites image={parcels} drawn={before} most={7} />
          <Group opacity={undimmed} transform={fall}>
            {layers && <Scenery image={layers.front} />}
          </Group>
          <Sprites image={atlas} drawn={effects} most={120} />
        </Group>
      </Canvas>
    </View>
  );
}
