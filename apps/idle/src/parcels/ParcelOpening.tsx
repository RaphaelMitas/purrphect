import { useState } from "react";
import {
  AccessibilityInfo,
  type GestureResponderEvent,
  PixelRatio,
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
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets";
import type { FormId } from "@/game/config";
import { useT } from "@/i18n/language";
import { BodyText } from "@/ui/BodyText";
import { LARGEST_TEXT, PixelText } from "@/ui/PixelText";
import { climbMs, findPicture, useParcelArtwork } from "./artwork";
import { feelCue } from "./cues";
import { FindLabel, type Words } from "./FindLabel";
import { type Area, arrange, isCramped } from "./layout";
import { goOn, type Opening, sealed, step, tearOpen, touchDown, touchMove, touchUp } from "./opening";
import { paintOpening } from "./paint";
import { TAPE } from "./paintParcel";
import { findsInOrder, type OpenedFind, type OpenedParcel } from "./parcel";
import { guarantees, spokenFind } from "./spoken";
import { type Cue, timetableFor } from "./timing";

const LONGEST_STEP_MS = 50;
const FOOT_APPEARS_MS = 300;

export function ParcelOpening({
  opened,
  form,
  wordsFor,
  onDone,
}: {
  opened: readonly [OpenedParcel, ...OpenedParcel[]];
  form: FormId;
  wordsFor: (find: OpenedFind) => Words;
  onDone: () => void;
}) {
  const t = useT();
  const image = useParcelArtwork();
  const { width, height, fontScale } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const still = useReducedMotion();
  const [phase, setPhase] = useState<Opening["phase"]>("sealed");
  const [labelHeights, setLabelHeights] = useState<number[]>([]);
  const [footHeight, setFootHeight] = useState(0);
  const opening = useSharedValue<Opening>(sealed(1 + (Date.now() % 100_000)));

  const newest = opened[opened.length - 1] ?? opened[0];
  const finds = findsInOrder(opened);
  const many = opened.length > 1;
  const isFirstEver = opened[0].number === 1;
  const timetable = timetableFor(finds, { many, isFirstEver, climb: climbMs(form) });
  const density = PixelRatio.get();
  const area: Area = { width, height, top, bottom };
  const cramped = isCramped(area, Math.min(fontScale, LARGEST_TEXT), many);
  const layout = arrange(
    area,
    finds.map((_, i) => labelHeights[i] ?? 0),
    footHeight,
    density,
  );
  const stripWidth = TAPE.length * layout.parcel.points;
  const show = {
    layout,
    timetable,
    finds: finds.map(({ id, rank, rankedUp, rarity }) => ({ picture: findPicture(id, rank), rank, rankedUp, rarity })),
    parcels: opened.length,
    form,
    isFirstEver,
    still,
  };

  const promises = guarantees(t, newest);
  const summary = [
    ...finds.map((find) => spokenFind(t, find, wordsFor(find))),
    ...promises.map((promise) => `${promise}.`),
  ].join(" ");
  const spoken = {
    sealed: `${t.parcels.closed(opened.length)}. ${t.parcels.tear}`,
    opening: t.parcels.closed(opened.length),
    shown: `${summary} ${t.parcels.goOn}`,
    boxing: t.parcels.goOn,
    done: "",
  }[phase];

  const hear = (cues: Cue[]) => {
    cues.forEach(feelCue);
    if (cues.includes("give")) setPhase("opening");
    if (cues.includes("shown")) {
      setPhase("shown");
      AccessibilityInfo.announceForAccessibility(summary);
    }
    if (cues.includes("done")) onDone();
  };

  useFrameCallback(({ timeSincePreviousFrame }) => {
    "worklet";
    const ms = Math.min(timeSincePreviousFrame ?? 0, LONGEST_STEP_MS);
    opening.modify((current) => {
      "worklet";
      const cues = step(current, ms, timetable, still);
      if (cues.length > 0) scheduleOnRN(hear, cues);
      return current;
    });
  });

  const picture = useDerivedValue(() =>
    createPicture((canvas) => {
      "worklet";
      paintOpening(canvas, image, density, opening.value, show);
    }),
  );
  const foot = useAnimatedStyle(() => {
    const { phase: current, age, clock } = opening.value;
    if (current === "shown") return { opacity: Math.min(1, age / FOOT_APPEARS_MS) };
    return { opacity: current === "boxing" ? Math.max(0, 1 - clock / 120) : 0 };
  });
  const prompt = useAnimatedStyle(() => {
    const { phase: current, age, torn } = opening.value;
    return {
      opacity: current === "sealed" ? Math.min(1, Math.max(0, age - 500) / 300) * (1 - Math.min(1, torn * 3)) : 0,
    };
  });

  const edit = <Args extends unknown[]>(change: (current: Opening, ...args: Args) => void, ...args: Args) =>
    scheduleOnUI(() => {
      "worklet";
      opening.modify((current) => {
        "worklet";
        change(current, ...args);
        return current;
      });
    });
  const activate = () => edit(phase === "sealed" ? tearOpen : goOn);
  const release = () => edit(touchUp, timetable);

  return (
    <View
      style={StyleSheet.absoluteFill}
      className="bg-night"
      accessible
      accessibilityViewIsModal
      accessibilityRole="button"
      accessibilityLabel={spoken}
      accessibilityActions={[{ name: "activate" }]}
      onAccessibilityAction={activate}
      onAccessibilityTap={activate}
      testID="parcel"
      onStartShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={({ nativeEvent }: GestureResponderEvent) =>
        edit(touchDown, nativeEvent.pageX, nativeEvent.timestamp)
      }
      onResponderMove={({ nativeEvent }: GestureResponderEvent) =>
        edit(touchMove, nativeEvent.pageX, nativeEvent.timestamp, stripWidth)
      }
      onResponderRelease={release}
      onResponderTerminate={release}
    >
      <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
        <Picture picture={picture} />
      </Canvas>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {finds.map((find, i) => {
          const times = timetable.cards[i];
          const frame = layout.labels[i];
          if (!times || !frame) return null;
          return (
            <FindLabel
              key={times.turnAt}
              find={find}
              words={wordsFor(find)}
              times={times}
              opening={opening}
              isHero={i === finds.length - 1}
              isBrief={many}
              isCramped={cramped}
              frame={frame}
              onHeight={(measured) =>
                setLabelHeights((before) => finds.map((_, other) => (other === i ? measured : (before[other] ?? 0))))
              }
            />
          );
        })}
        {isFirstEver && (
          <Animated.View
            className="absolute inset-x-6 items-center"
            style={[{ top: layout.parcel.y + 18 * layout.parcel.points }, prompt]}
          >
            <PixelText big className="text-center text-white">
              {t.parcels.tear}
            </PixelText>
          </Animated.View>
        )}
        <Animated.View
          className="absolute inset-x-6 items-center gap-1"
          style={[{ top: layout.footTop }, foot]}
          onLayout={({ nativeEvent }) => setFootHeight(nativeEvent.layout.height)}
        >
          {(cramped ? [] : promises).map((promise) => (
            <BodyText key={promise} className="text-center text-sm leading-5 text-[#B79AD6]">
              {promise}
            </BodyText>
          ))}
          <PixelText className="mt-1 text-center text-glow">{t.parcels.goOn}</PixelText>
        </Animated.View>
      </View>
    </View>
  );
}
