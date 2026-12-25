import { Text } from "@purrphect/ui/text";
import { View } from "react-native";
import { config, formIds, type PathId, pathIds } from "@/game/config";
import { useT } from "@/i18n/language";
import { Picture } from "./Picture";
import { PixelButton } from "./PixelButton";
import { PixelText } from "./PixelText";
import { Sheet } from "./Sheet";

const { cosy, wild, mystic } = config.paths;
const NUMBERS = {
  away: Math.round((cosy.awayMultiplier - 1) * 100),
  pets: wild.petStrength,
  zoomies: wild.zoomiesMultiplier,
  discount: mystic.demandDiscount,
};

const firstFormOf = (path: PathId) =>
  formIds.find((id) => config.forms[id].path === path && config.forms[id].stage === 1) ?? "kitten";

export function PathSheet({ onChoose, onClose }: { onChoose: (path: PathId) => void; onClose: () => void }) {
  const t = useT();
  return (
    <Sheet onClose={onClose}>
      <PixelText big accessibilityRole="header">
        {t.evolution.chooseTitle}
      </PixelText>
      <Text className="text-faded">{t.evolution.chooseLine}</Text>
      {pathIds.map((path) => {
        const form = firstFormOf(path);
        return (
          <PixelButton
            key={path}
            label={t.evolution.choose(t.evolution.paths[path])}
            tone="paper"
            className="flex-row items-center gap-3 p-3 pb-4"
            onPress={() => onChoose(path)}
          >
            <View className="w-28 items-center">
              <Picture name={`cat/${form}/idle/0`} points={1.5} />
            </View>
            <View className="flex-1">
              <PixelText className="text-level">{t.evolution.paths[path]}</PixelText>
              <PixelText>{t.forms[form].name}</PixelText>
              <Text className="text-sm leading-5 text-faded">{t.evolution.effects[path](NUMBERS)}</Text>
            </View>
          </PixelButton>
        );
      })}
    </Sheet>
  );
}
