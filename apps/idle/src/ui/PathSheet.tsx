import { useState } from "react";
import { View } from "react-native";
import { config, type FormId, type PathId } from "@/game/config";
import { nextForms, zoomiesMultiplier, zoomiesOnPath } from "@/game/view";
import { useT } from "@/i18n/language";
import { useGame } from "@/store/game";
import { BodyText } from "./BodyText";
import { Picture } from "./Picture";
import { PixelButton } from "./PixelButton";
import { PixelText } from "./PixelText";
import { Sheet } from "./Sheet";
import { TextButton } from "./TextButton";

const { cosy, wild, mystic } = config.paths;
const FIXED_NUMBERS = {
  away: Math.round((cosy.awayMultiplier - 1) * 100),
  pets: wild.petStrength,
  discount: mystic.demandDiscount,
};

export function PathSheet({ onChoose, onClose }: { onChoose: (path: PathId) => void; onClose: () => void }) {
  const { evolution, forms } = useT();
  const usualZoomies = useGame(zoomiesMultiplier);
  const zoomies = useGame((state) => zoomiesOnPath(state, "wild"));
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
          const { name } = forms[form];
          const effect = evolution.effects[path]({ ...FIXED_NUMBERS, usualZoomies, zoomies });
          const selected = path === chosen?.path;
          return (
            <PixelButton
              key={path}
              role="radio"
              label={`${evolution.choose(evolution.paths[path])}. ${name}. ${effect}`}
              selected={selected}
              tone={selected ? "pink" : "paper"}
              className="flex-row items-center gap-3 p-2 pb-3"
              onPress={() => setChosen({ path, form })}
            >
              <View className="w-28 items-center">
                <Picture name={`cat/${form}/idle/0`} points={1.5} />
              </View>
              <View className="flex-1">
                <PixelText className={selected ? undefined : "text-level"}>{evolution.paths[path]}</PixelText>
                <PixelText>{name}</PixelText>
                <BodyText className={selected ? "text-sm leading-5 text-ink" : "text-sm leading-5 text-faded"}>
                  {effect}
                </BodyText>
              </View>
            </PixelButton>
          );
        })}
      </View>
    </Sheet>
  );
}
