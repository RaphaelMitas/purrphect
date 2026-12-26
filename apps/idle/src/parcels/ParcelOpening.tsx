import { type ReactNode, useState } from "react";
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
import { scheduleOnRN } from "react-native-worklets";
import { parcelSounds } from "@/feel/parcelSounds";
import type { FollowerId, FormId, PlaceId } from "@/game/config";
import { formatPercent } from "@/game/format";
import { gainOf, type OpenedFind, type OpenedParcel } from "@/game/parcels";
import { useT } from "@/i18n/language";
import { useArtwork } from "@/scene/artwork";
import { change } from "@/scene/change";
import { BodyText } from "@/ui/BodyText";
import { LARGEST_TEXT, PixelText } from "@/ui/PixelText";
import { climbMs, findPicture } from "./artwork";
import { bystandersFor, spaceBeside } from "./crew";
import { feelCue } from "./cues";
import { bodySize, FindLabel } from "./FindLabel";
import { findsInOrder } from "./inOrder";
import { type Area, arrange, isCramped, MARGIN, TAPE, textScaleOn } from "./layout";
import { goOn, type Opening, sealed, step, tearOpen, touchDown, touchMove, touchUp } from "./opening";
import { paintOpening } from "./paint";
import { guarantees, spokenFind } from "./spoken";
import { type Cue, timetableFor } from "./timing";

const LONGEST_STEP_MS = 50;
const FOOT_APPEARS_MS = 300;
const BOW_ENDS = 47;
const OFFER_HEIGHT = 56;

export function ParcelOpening({
  opened,
  form,
  isCosmic,
  place,
  broughtBy,
  others,
  offer,
  parcelsToNextRoom,
  onShown,
  onDone,
}: {
  opened: readonly [OpenedParcel, ...OpenedParcel[]];
  form: FormId;
  isCosmic: boolean;
  place: PlaceId;
  broughtBy: FollowerId;
  others: readonly FollowerId[];
  offer: ReactNode;
  parcelsToNextRoom: number | null;
  onShown: () => void;
  onDone: () => void;
}) {
  useState(parcelSounds);
  const t = useT();
  const { atlas, parcels, places } = useArtwork();
  const { width, height, fontScale } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const still = useReducedMotion();
  const [phase, setPhase] = useState<Opening["phase"]>("sealed");
  const [labelHeights, setLabelHeights] = useState<number[]>([]);
  const [footHeight, setFootHeight] = useState(0);
  const opening = useSharedValue<Opening>(sealed(1 + (Date.now() % 100_000)));

  const newest = opened[opened.length - 1] ?? opened[0];
  const finds = findsInOrder(opened);
  const rarities = finds.map(({ rarity }) => rarity);
  const many = opened.length > 1;
  const isFirstEver = opened[0].number === 1;
  const timetable = timetableFor(finds, { many, isFirstEver, climb: climbMs(form) });
  const density = PixelRatio.get();
  const textScale = textScaleOn(width, height);
  const area: Area = { width, height, top, bottom };
  const cramped = isCramped(area, Math.min(fontScale, LARGEST_TEXT) * textScale, rarities, many);
  const layout = arrange(
    area,
    finds.map((_, i) => labelHeights[i] ?? 0),
    footHeight,
    density,
    rarities,
  );
  const footInset = width / 2 - spaceBeside(layout) * layout.parcel.points;
  const back = places.find(({ id }) => id === place)?.back ?? atlas;
  const stripWidth = TAPE.length * layout.parcel.points;
  const show = {
    layout,
    timetable,
    finds: finds.map(({ id, rank, rankedUp, rarity }) => ({ picture: findPicture(id, rank), rank, rankedUp, rarity })),
    parcels: opened.length,
    form,
    isCosmic,
    crew: bystandersFor(broughtBy, others, layout),
    isFirstEver,
    still,
  };

  const wordsFor = ({ id, rank }: OpenedFind) => {
    const [name, ...lines] = t.finds[id];
    return { name, line: lines[Math.min(rank, lines.length) - 1] ?? "" };
  };
  const promises = finds.length === 0 ? [t.parcels.onlyABox] : guarantees(t, newest);
  const gain = gainOf(opened);
  const gained = [
    ...(gain > 0 ? [t.parcels.gain(formatPercent(gain, t.locale))] : []),
    ...(parcelsToNextRoom === null ? [] : [t.home.next(parcelsToNextRoom)]),
  ];
  const summary = [
    ...finds.map((find, i) => spokenFind(t, find, wordsFor(find), !many && i === finds.length - 1)),
    ...[...gained, ...promises].map((line) => `${line}.`),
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
      onShown();
      AccessibilityInfo.announceForAccessibility(summary);
    }
    if (cues.includes("boxing")) setPhase("boxing");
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
      paintOpening(canvas, { parcels, sprites: atlas, place: back }, density, opening.value, show);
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

  const activate = () => change(opening, phase === "sealed" ? tearOpen : goOn);
  const release = () => change(opening, touchUp, timetable);

  return (
    <View style={StyleSheet.absoluteFill} className="bg-night" accessibilityViewIsModal>
      <View
        style={StyleSheet.absoluteFill}
        accessible
        accessibilityRole="button"
        accessibilityLabel={spoken}
        accessibilityActions={[{ name: "activate", label: phase === "sealed" ? t.parcels.tear : t.parcels.goOn }]}
        onAccessibilityAction={activate}
        onAccessibilityTap={activate}
        testID="parcel"
        onStartShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={({ nativeEvent }: GestureResponderEvent) =>
          change(opening, touchDown, nativeEvent.pageX, nativeEvent.timestamp)
        }
        onResponderMove={({ nativeEvent }: GestureResponderEvent) =>
          change(opening, touchMove, nativeEvent.pageX, nativeEvent.timestamp, stripWidth)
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
                others={timetable.cards}
                isHero={i === finds.length - 1}
                isBrief={many}
                isCramped={cramped}
                scale={textScale}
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
              style={[{ bottom: height - layout.parcel.y + BOW_ENDS * layout.parcel.points }, prompt]}
            >
              <PixelText big scale={textScale} className="text-center text-white">
                {t.parcels.tear}
              </PixelText>
            </Animated.View>
          )}
          <Animated.View
            className="absolute items-center gap-1"
            style={[
              { top: layout.footTop, left: footInset, right: footInset, paddingBottom: offer ? OFFER_HEIGHT : 0 },
              foot,
            ]}
            onLayout={({ nativeEvent }) => setFootHeight(nativeEvent.layout.height)}
          >
            {gained.map((line) => (
              <PixelText key={line} scale={textScale} className="text-center text-white">
                {line}
              </PixelText>
            ))}
            {(cramped && finds.length > 0 ? [] : promises).map((promise) => (
              <BodyText key={promise} className="text-center text-[#D3BDEB]" style={bodySize(textScale)}>
                {promise}
              </BodyText>
            ))}
            <PixelText scale={textScale} className="mt-1 text-center text-glow">
              {t.parcels.goOn}
            </PixelText>
          </Animated.View>
        </View>
      </View>
      {phase === "shown" && offer && (
        <View className="absolute items-center" style={{ bottom: bottom + MARGIN, left: footInset, right: footInset }}>
          {offer}
        </View>
      )}
    </View>
  );
}
