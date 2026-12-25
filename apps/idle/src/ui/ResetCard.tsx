import { Text } from "@purrphect/ui/text";
import { View } from "react-native";
import type { FormId } from "@/game/config";
import { isCosmic } from "@/game/view";
import { useT } from "@/i18n/language";
import { startOver } from "@/play";
import type { Reset } from "@/scene/reset";
import { useGame } from "@/store/game";
import { CatPicture } from "./CatPicture";
import { PixelBar } from "./PixelBar";
import { PixelButton } from "./PixelButton";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";
import { TONES } from "./tones";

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
  return (
    <PixelPanel tone="plum" className="flex-none gap-1.5 px-3 pb-3.5 pt-1.5">
      <View>
        <PixelText big accessibilityRole="header" className="text-white">
          {title}
        </PixelText>
        <Text className="text-sm leading-5 text-white">{line}</Text>
      </View>
      <View className="flex-row items-center">
        <Side title={t.reset.before} form={form} facts={before} />
        <PixelText big className="text-white">
          ›
        </PixelText>
        <Side title={t.reset.after} form="kitten" facts={after} />
      </View>
      {missing.map(({ name, text, part }) => (
        <View key={name} className="gap-1">
          <PixelText className="text-white">{text}</PixelText>
          <PixelBar part={part} tone="butter" height={12} back={TONES.plum.lip} />
        </View>
      ))}
      {missing.length === 0 && (
        <PixelButton
          label={go}
          tone="butter"
          style={{ height: 46 }}
          className="items-center justify-center pb-1"
          onPress={() => {
            onStart();
            startOver(kind);
          }}
        >
          <PixelText>{go}</PixelText>
        </PixelButton>
      )}
      {note && <Text className="text-sm leading-5 text-white">{note}</Text>}
    </PixelPanel>
  );
}
