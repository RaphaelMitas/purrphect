import { useState } from "react";
import { ScrollView, View } from "react-native";
import { useFrameCallback, useSharedValue } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { type FollowerId, type FormId, type PlaceId, placeIds } from "@/game/config";
import { useT } from "@/i18n/language";
import { ParcelOpening } from "@/parcels/ParcelOpening";
import { PixelText } from "@/ui/PixelText";
import { TextButton } from "@/ui/TextButton";
import { SAMPLES, type Sample } from "./samples";
import { wordsIn } from "./words";

const FORMS: FormId[] = ["kitten", "loaf", "eclipse"];
const COURIERS: FollowerId[] = ["mouse", "human", "dog"];
const COATS = ["plain", "cosmic"] as const;
const CREW: FollowerId[] = ["mouse", "pigeon", "raccoon", "human", "dog", "rabbit"];
const REPORT_EVERY = 30;

function report(gaps: number[]) {
  const total = gaps.reduce((sum, gap) => sum + gap, 0);
  const late = gaps.filter((gap) => gap > 20).length;
  return `${((gaps.length * 1000) / total).toFixed(1)} frames per second, ${late} of ${gaps.length} late, longest ${Math.max(...gaps).toFixed(0)} ms`;
}

function FrameMeter({ onReport }: { onReport: (text: string) => void }) {
  const gaps = useSharedValue<number[]>([]);
  const send = (values: number[]) => onReport(report(values));
  useFrameCallback(({ timeSincePreviousFrame }) => {
    "worklet";
    if (timeSincePreviousFrame === null) return;
    gaps.value.push(timeSincePreviousFrame);
    if (gaps.value.length % REPORT_EVERY === 0) scheduleOnRN(send, gaps.value);
  });
  return null;
}

function Choice<Option extends string>({
  options,
  chosen,
  onChoose,
}: {
  options: readonly Option[];
  chosen: Option;
  onChoose: (option: Option) => void;
}) {
  return (
    <View className="flex-row gap-2">
      {options.map((each) => (
        <TextButton
          key={each}
          text={each}
          tone={each === chosen ? "pink" : "paper"}
          style={{ flex: 1 }}
          onPress={() => onChoose(each)}
        />
      ))}
    </View>
  );
}

export default function ParcelStories() {
  const { locale } = useT();
  const [sample, setSample] = useState<Sample | null>(null);
  const [form, setForm] = useState<FormId>("kitten");
  const [place, setPlace] = useState<PlaceId>("alley");
  const [courier, setCourier] = useState<FollowerId>("mouse");
  const [coat, setCoat] = useState<(typeof COATS)[number]>("plain");
  const [frames, setFrames] = useState("");
  if (sample) {
    return (
      <>
        <FrameMeter onReport={setFrames} />
        <ParcelOpening
          opened={SAMPLES[sample]}
          form={form}
          isCosmic={coat === "cosmic"}
          place={place}
          broughtBy={courier}
          others={CREW}
          wordsFor={wordsIn(locale)}
          onDone={() => setSample(null)}
        />
      </>
    );
  }
  const names = Object.keys(SAMPLES).filter((name): name is Sample => name in SAMPLES);
  return (
    <SafeAreaView className="flex-1 bg-page">
      <ScrollView contentContainerClassName="gap-3 px-8 py-4">
        {names.map((name) => (
          <TextButton key={name} text={name} style={{ minHeight: 44 }} onPress={() => setSample(name)} />
        ))}
        <Choice options={FORMS} chosen={form} onChoose={setForm} />
        <Choice options={COURIERS} chosen={courier} onChoose={setCourier} />
        <Choice options={COATS} chosen={coat} onChoose={setCoat} />
        <Choice options={placeIds.slice(0, 3)} chosen={place} onChoose={setPlace} />
        <Choice options={placeIds.slice(3)} chosen={place} onChoose={setPlace} />
        <PixelText testID="frames">{frames}</PixelText>
      </ScrollView>
    </SafeAreaView>
  );
}
