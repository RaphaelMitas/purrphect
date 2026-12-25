import { Text } from "@purrphect/ui/text";
import { View } from "react-native";
import { config, formIds, type PathId, pathIds } from "@/game/config";
import { useT } from "@/i18n/language";
import { Picture } from "./Picture";
import { PixelButton } from "./PixelButton";
import { PixelText } from "./PixelText";

const { cosy, wild, mystic } = config.paths;
const NUMBERS = {
  away: Math.round((cosy.awayMultiplier - 1) * 100),
  pets: wild.petStrength,
  usualZoomies: config.zoomies.multiplier,
  zoomies: wild.zoomiesMultiplier,
  discount: mystic.demandDiscount,
};

const firstFormOf = (path: PathId) =>
  formIds.find((id) => config.forms[id].path === path && config.forms[id].stage === 1) ?? "kitten";

export function PathChoices({ onChoose }: { onChoose: (path: PathId) => void }) {
  const { evolution, forms } = useT();
  return (
    <>
      <Text className="text-faded">{evolution.chooseLine}</Text>
      {pathIds.map((path) => {
        const form = firstFormOf(path);
        const { name } = forms[form];
        const effect = evolution.effects[path](NUMBERS);
        return (
          <PixelButton
            key={path}
            label={`${evolution.choose(evolution.paths[path])}. ${name}. ${effect}`}
            tone="paper"
            className="flex-row items-center gap-3 p-3 pb-4"
            onPress={() => onChoose(path)}
          >
            <View className="w-28 items-center">
              <Picture name={`cat/${form}/idle/0`} points={1.5} />
            </View>
            <View className="flex-1">
              <PixelText className="text-level">{evolution.paths[path]}</PixelText>
              <PixelText>{name}</PixelText>
              <Text className="text-sm leading-5 text-faded">{effect}</Text>
            </View>
          </PixelButton>
        );
      })}
    </>
  );
}
