import { View } from "react-native";
import type { FormId } from "@/game/config";
import { isCosmic } from "@/game/view";
import { useT } from "@/i18n/language";
import { mayStartOver } from "@/play";
import type { Reset } from "@/scene/reset";
import { useGame } from "@/store/game";
import { BodyText } from "./BodyText";
import { CatPicture } from "./CatPicture";
import { PixelBar } from "./PixelBar";
import { PixelPanel } from "./PixelPanel";
import { PixelText } from "./PixelText";
import { TextButton } from "./TextButton";
import { TONES } from "./tones";
import { useWaits, type Wait } from "./waits";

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
  goal,
  note,
  onAsk,
}: {
  kind: Reset;
  before: string[];
  after: string[];
  goal: Wait;
  note?: string;
  onAsk: () => void;
}) {
  const t = useT();
  const form = useGame((state) => state.life.form);
  const ready = useGame(mayStartOver[kind]);
  const waits = useWaits(goal);
  const { title, line, go } = t[kind];
  return (
    <PixelPanel tone="plum" className="gap-1.5 px-3 pb-3.5 pt-1.5">
      <View>
        <PixelText big accessibilityRole="header" className="text-white">
          {title}
        </PixelText>
        <BodyText className="text-sm leading-5 text-white">{line}</BodyText>
      </View>
      <View className="flex-row">
        <Side title={t.reset.before} form={form} facts={before} />
        <PixelText big className="self-center text-white">
          ›
        </PixelText>
        <Side title={t.reset.after} form="kitten" facts={after} />
      </View>
      {ready ? (
        <TextButton text={go} tone="butter" onPress={onAsk} />
      ) : (
        waits.map(({ text, part }) => (
          <View key={text} className="gap-1">
            <PixelText className="text-white">{text}</PixelText>
            <PixelBar part={part} tone="butter" height={12} back={TONES.plum.lip} />
          </View>
        ))
      )}
      {note && <BodyText className="text-sm leading-5 text-white">{note}</BodyText>}
    </PixelPanel>
  );
}
