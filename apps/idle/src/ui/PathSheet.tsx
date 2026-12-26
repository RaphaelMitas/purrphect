import { useState } from "react";
import { View } from "react-native";
import { config, type FormId, type PathId } from "@/game/config";
import { nextForms } from "@/game/view";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { BodyText } from "./BodyText";
import { Picture } from "./Picture";
import { PixelButton } from "./PixelButton";
import { PixelText } from "./PixelText";
import { whatPathGives } from "./pathWords";
import { Sheet } from "./Sheet";
import { TextButton } from "./TextButton";

function PathChoice({
  path,
  form,
  selected,
  onPress,
}: {
  path: PathId;
  form: FormId;
  selected: boolean;
  onPress: () => void;
}) {
  const t = useT();
  const effect = useGame((state) => whatPathGives(state, path, t));
  const { name } = t.forms[form];
  return (
    <PixelButton
      role="radio"
      label={`${t.evolution.choose(t.evolution.paths[path])}. ${name}. ${effect}`}
      selected={selected}
      tone={selected ? "pink" : "paper"}
      className="flex-row items-center gap-3 p-2 pb-3"
      onPress={onPress}
    >
      <View className="w-28 items-center">
        <Picture name={`cat/${form}/idle/0`} points={1.5} />
      </View>
      <View className="flex-1">
        <PixelText className={selected ? undefined : "text-level"}>{t.evolution.paths[path]}</PixelText>
        <PixelText>{name}</PixelText>
        <BodyText className={selected ? "text-sm leading-5 text-ink" : "text-sm leading-5 text-faded"}>
          {effect}
        </BodyText>
      </View>
    </PixelButton>
  );
}

export function PathSheet({ onChoose, onClose }: { onChoose: (path: PathId) => void; onClose: () => void }) {
  const { evolution, forms } = useT();
  const [chosen, setChosen] = useState<{ path: PathId; form: FormId } | null>(null);
  return (
    <Sheet
      title={evolution.chooseTitle}
      closesOutside
      onClose={onClose}
      actions={
        <>
          <TextButton
            text={chosen ? evolution.become(forms[chosen.form].name) : evolution.chooseFirst}
            tone="butter"
            disabled={!chosen}
            onPress={() => chosen && onChoose(chosen.path)}
          />
          <TextButton text={evolution.later} tone="paper" onPress={onClose} />
        </>
      }
    >
      <BodyText className="text-faded">{evolution.chooseLine}</BodyText>
      <View accessibilityRole="radiogroup" accessibilityLabel={evolution.chooseTitle} className="gap-2">
        {nextForms("kitten").map((form) => {
          const { path } = config.forms[form];
          if (!path) return null;
          return (
            <PathChoice
              key={path}
              path={path}
              form={form}
              selected={path === chosen?.path}
              onPress={() => setChosen({ path, form })}
            />
          );
        })}
      </View>
    </Sheet>
  );
}
