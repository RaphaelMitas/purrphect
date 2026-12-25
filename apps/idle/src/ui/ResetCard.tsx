import { useState } from "react";
import { View } from "react-native";
import type { FormId } from "@/game/config";
import { isCosmic } from "@/game/view";
import { useT } from "@/i18n/language";
import { startOver } from "@/play";
import type { Reset } from "@/scene/reset";
import { useGame } from "@/store/game";
import { BodyText } from "./BodyText";
import { CatPicture } from "./CatPicture";
import { PixelBar } from "./PixelBar";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";
import { TextButton } from "./TextButton";
import { TONES } from "./tones";
import { useAfterOpening } from "./useAfterOpening";

export interface Condition {
  name: string;
  text: string;
  part: number;
}

function Side({ title, form, facts }: { title: string; form: FormId; facts: string[] }) {
  const cosmic = useGame((state) => isCosmic(state, form));
  return (
    <View className="flex-1 items-center">
      <PixelText className="text-white">{title}</PixelText>
      <CatPicture form={form} cosmic={cosmic} width={130} height={66} />
      {facts.map((fact) => (
        <PixelText key={fact} className="text-center text-glow">
          {fact}
        </PixelText>
      ))}
    </View>
  );
}

function Decline({ text, onPress }: { text: string; onPress: () => void }) {
  const afterOpening = useAfterOpening();
  return <TextButton text={text} tone="paper" onPress={afterOpening(onPress)} />;
}

export function ResetCard({
  kind,
  before,
  after,
  note,
  missing,
  onStart,
}: {
  kind: Reset;
  before: string[];
  after: string[];
  note?: string;
  missing: Condition[];
  onStart: () => void;
}) {
  const t = useT();
  const form = useGame((state) => state.form);
  const { title, line, go } = t[kind];
  const [opened, setOpened] = useState(false);
  const ready = missing.length === 0;
  const asking = opened && ready;
  return (
    <PixelPanel tone="plum" className="gap-1.5 px-3 pb-3.5 pt-1.5">
      <View>
        <PixelText big accessibilityRole="header" className="text-white">
          {title}
        </PixelText>
        <BodyText className="text-sm leading-5 text-white">{line}</BodyText>
      </View>
      <View>
        <View
          accessibilityElementsHidden={asking}
          importantForAccessibility={asking ? "no-hide-descendants" : "auto"}
          className="flex-row items-center"
          style={{ opacity: asking ? 0 : 1 }}
        >
          <Side title={t.reset.before} form={form} facts={before} />
          <PixelText big className="text-white">
            ›
          </PixelText>
          <Side title={t.reset.after} form="kitten" facts={after} />
        </View>
        {asking && (
          <View className="absolute inset-0 justify-end gap-3 pb-5">
            <PixelText className="text-center text-white">{t.reset.sure}</PixelText>
            <TextButton
              text={t.reset.yes}
              tone="butter"
              onPress={() => {
                onStart();
                startOver(kind);
              }}
            />
          </View>
        )}
      </View>
      {missing.map(({ name, text, part }) => (
        <View key={name} className="gap-1">
          <PixelText className="text-white">{text}</PixelText>
          <PixelBar part={part} tone="butter" height={12} back={TONES.plum.lip} />
        </View>
      ))}
      {asking && <Decline text={t.reset.notYet} onPress={() => setOpened(false)} />}
      {ready && !asking && <TextButton text={go} tone="butter" onPress={() => setOpened(true)} />}
      {note && <BodyText className="text-sm leading-5 text-white">{note}</BodyText>}
    </PixelPanel>
  );
}
