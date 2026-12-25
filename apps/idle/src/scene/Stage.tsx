import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { AppState, PixelRatio, StyleSheet, View } from "react-native";
import { type SharedValue, useDerivedValue, useFrameCallback, useSharedValue } from "react-native-reanimated";
import {
  Atlas,
  Canvas,
  Fill,
  FilterMode,
  Group,
  Image,
  MipmapMode,
  Rect,
  type SkImage,
  useRectBuffer,
  useRSXformBuffer,
} from "react-native-skia";
import { scheduleOnRN } from "react-native-worklets";
import type { PlaceId } from "@/game/config";
import { useArtwork } from "./artwork";
import { cameraFor } from "./camera";
import { type Drawn, drawCat, drawEffects, drawLight, drawWalkers } from "./layout";
import { world } from "./scene";
import { VIEW } from "./scenery";
import { isLively, step } from "./world";

const NEAREST = { filter: FilterMode.Nearest, mipmap: MipmapMode.None };
const NIGHT = "#140C28";
const LONGEST_STEP_MS = 100;
const QUIET_STEP_MS = 30;
const EVOLUTION_DIM = 0.5;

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

export function Stage({ place, onReveal }: { place: PlaceId; onReveal: () => void }) {
  const { atlas, places } = useArtwork();
  const size = useSharedValue({ width: 0, height: 0 });
  const waited = useSharedValue(0);
  const [visit, setVisit] = useState(0);
  const density = PixelRatio.get();

  const frames = useFrameCallback(({ timeSincePreviousFrame }) => {
    "worklet";
    waited.value += Math.min(timeSincePreviousFrame ?? 0, LONGEST_STEP_MS);
    if (!isLively(world.value) && waited.value < QUIET_STEP_MS) return;
    const ms = waited.value;
    waited.value = 0;
    world.modify((current) => {
      "worklet";
      if (step(current, ms).revealed) scheduleOnRN(onReveal);
      return current;
    });
  }, false);

  useFocusEffect(
    useCallback(() => {
      const follow = () => frames.setActive(AppState.currentState === "active");
      setVisit((count) => count + 1);
      follow();
      const listener = AppState.addEventListener("change", follow);
      return () => {
        listener.remove();
        frames.setActive(false);
      };
    }, [frames]),
  );

  const camera = useDerivedValue(() => {
    const { scale, x, y } = cameraFor(world.value.form, size.value.width, size.value.height, density);
    return [{ translateX: x }, { translateY: y }, { scale }];
  });
  const cat = useDerivedValue(() => drawCat(world.value));
  const rightwards = useDerivedValue(() => drawWalkers(world.value, 1));
  const leftwards = useDerivedValue(() =>
    drawWalkers(world.value, -1).map(({ frame, left, top }) => ({
      frame,
      left: -(left + 2 * frame.anchorX),
      top,
    })),
  );
  const effects = useDerivedValue(() => drawEffects(world.value));
  const light = useDerivedValue(() => drawLight(world.value));
  const dim = useDerivedValue(() => {
    const { evolving, form } = world.value;
    return evolving && form !== evolving.to ? EVOLUTION_DIM : 0;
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
        <Group transform={camera}>
          {layers && <Scenery image={layers.back} />}
          <Rect x={-VIEW.originX} y={0} width={VIEW.width} height={VIEW.height} color={NIGHT} opacity={dim} />
          <Sprites image={atlas} drawn={light} most={1} />
          <Sprites image={atlas} drawn={cat} most={1} />
          <Sprites image={atlas} drawn={rightwards} most={5} />
          <Group transform={[{ scaleX: -1 }]}>
            <Sprites image={atlas} drawn={leftwards} most={5} />
          </Group>
          <Group opacity={undimmed}>{layers && <Scenery image={layers.front} />}</Group>
          <Sprites image={atlas} drawn={effects} most={120} />
        </Group>
      </Canvas>
    </View>
  );
}
